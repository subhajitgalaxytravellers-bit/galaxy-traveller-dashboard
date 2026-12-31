import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Header } from '@/components/Header';
import {
  IconAddressBook,
  IconAlertTriangle,
  IconBrandWhatsapp,
  IconChartBar,
  IconCreditCard,
  IconEye,
  IconEyeClosed,
  IconFileInvoice,
  IconHierarchy3,
  IconSend,
  IconServer,
  IconTemplate,
} from '@tabler/icons-react';
import api from '@/lib/api';
import { toast } from 'react-toastify';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import PermButton from '@/components/guard/PermButton';
import ExportDialog from '@/components/dialogs/ExportDialog';

/* ---------------------------------------------------------------- */
/* Defaults                                                          */
/* ---------------------------------------------------------------- */

const DEFAULTS = {
  tracking: { gtmId: '', fbPixel: '', extraScripts: '' },
  whatsapp: { enabled: false, number: '', message: '', position: 'bottom-right' },
  smtp: {
    host: '',
    port: 587,
    username: '',
    password: '',
    encryption: 'tls',
    fromName: '',
    fromEmail: '',
  },
  contact: {
    contact1: '',
    contact2: '',
    email1: '',
    email2: '',
    location1: '',
    location2: '',
    location3: '',
    brief: '',
  },
  templates: {
    otp: { subject: '', body: '' },
    attachment: { subject: '', body: '' },
    status: { subject: '', body: '' },
    coupon_generic: { subject: '', body: '' },
  },
  razorpay: { keyId: '', keySecret: '' },
  invoice: {
    logoUrl: '',
    companyName: '',
    companyAddress: '',
    companyGST: '',
    companyState: '',
    companyStateCode: '',
    companyPAN: '',
    companyEmail: '',
    companyPhone: '',
    placeOfSupply: '',
    gstRate: '',
    sacCode: '',
    termsAndConditions: '',
  },
};

const GROUPS = [
  {
    label: 'General',
    items: [
      {
        id: 'contact',
        label: 'Website contact',
        icon: IconAddressBook,
        desc: 'Phone numbers, emails and addresses shown in the website footer.',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp button',
        icon: IconBrandWhatsapp,
        desc: 'The chat button visitors use to message you from the website.',
      },
    ],
  },
  {
    label: 'Email',
    items: [
      {
        id: 'smtp',
        label: 'Mail server',
        icon: IconServer,
        desc: 'The SMTP account used to send every email from the website.',
      },
      {
        id: 'templates',
        label: 'Email templates',
        icon: IconTemplate,
        desc: 'Subject and text of the login code and coupon emails.',
      },
    ],
  },
  {
    label: 'Payments',
    items: [
      {
        id: 'razorpay',
        label: 'Razorpay',
        icon: IconCreditCard,
        desc: 'API keys used to take online payments.',
      },
      {
        id: 'invoice',
        label: 'Invoice & GST',
        icon: IconFileInvoice,
        desc: 'Seller details printed on GST invoices.',
      },
    ],
  },
  {
    label: 'Marketing',
    items: [
      {
        id: 'tracking',
        label: 'Tracking',
        icon: IconChartBar,
        desc: 'Analytics and ad pixels for the website.',
      },
    ],
  },
];
const ALL = GROUPS.flatMap((g) => g.items);

const SUCCESS = {
  tracking: 'Tracking settings updated!',
  whatsapp: 'WhatsApp settings updated!',
  smtp: 'SMTP settings updated!',
  contact: 'Footer contact settings updated!',
  templates: 'Email messages updated!',
  razorpay: 'Razorpay settings updated!',
  invoice: 'Invoice settings updated!',
};

const INVOICE_REQUIRED = [
  { key: 'companyName', label: 'Company name' },
  { key: 'companyGST', label: 'GSTIN' },
  { key: 'companyState', label: 'State' },
  { key: 'companyStateCode', label: 'State code' },
  { key: 'gstRate', label: 'GST %' },
];

// Supports both { key, data: {...} } and { success, data: { key, data: {...} } }
const extractSettingsData = (payload) => {
  const root = payload?.data;
  if (!root || typeof root !== 'object') return {};
  if (root.data && typeof root.data === 'object' && root.data.data && typeof root.data.data === 'object') {
    return root.data.data;
  }
  if (root.data && typeof root.data === 'object') return root.data;
  return root;
};

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---------------------------------------------------------------- */
/* Small building blocks                                             */
/* ---------------------------------------------------------------- */

function Field({ label, hint, className = '', children }) {
  return (
    <label className={`grid content-start gap-1.5 ${className}`}>
      <span className='text-[13px] font-medium text-foreground'>{label}</span>
      {children}
      {hint && <span className='text-xs text-muted-foreground'>{hint}</span>}
    </label>
  );
}

function SecretInput({ value, onChange, placeholder, autoComplete = 'new-password' }) {
  const [show, setShow] = useState(false);
  return (
    <div className='relative'>
      <Input
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className='pr-10'
      />
      <button
        type='button'
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide' : 'Show'}
        className='absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'>
        {show ? <IconEyeClosed size={18} /> : <IconEye size={18} />}
      </button>
    </div>
  );
}

function SubHeading({ children }) {
  return (
    <p className='col-span-full pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
      {children}
    </p>
  );
}

function Placeholders({ items }) {
  return (
    <span className='flex flex-wrap items-center gap-1 text-xs text-muted-foreground'>
      Placeholders:
      {items.map((p) => (
        <code key={p} className='rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground'>
          {p}
        </code>
      ))}
    </span>
  );
}

function Panel({ section, dirty, saving, loading, onSave, extra, children }) {
  const Icon = section.icon;
  return (
    <section className='overflow-hidden rounded-xl border border-border bg-card shadow-xs'>
      <header className='flex items-start gap-3 border-b border-border px-5 py-4'>
        <span className='grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary'>
          <Icon size={18} />
        </span>
        <div className='min-w-0'>
          <h2 className='text-base font-semibold text-foreground'>{section.label}</h2>
          <p className='text-sm text-muted-foreground'>{section.desc}</p>
        </div>
      </header>

      <div className='grid gap-4 p-5 sm:grid-cols-2'>
        {loading ? (
          <p className='col-span-full flex items-center gap-2 text-sm text-muted-foreground'>
            <Loader2 className='h-4 w-4 animate-spin' /> Loading settings…
          </p>
        ) : (
          children
        )}
      </div>

      <footer className='flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3'>
        <span className='flex items-center gap-2 text-xs text-muted-foreground'>
          <span className={`h-2 w-2 rounded-full ${dirty ? 'bg-amber-500' : 'bg-emerald-500'}`} />
          {dirty ? 'Unsaved changes' : 'All changes saved'}
        </span>
        <div className='flex items-center gap-2'>
          {extra}
          <PermButton
            model='settings'
            action='update'
            onClick={onSave}
            disabled={saving || loading || !dirty}
            className='min-w-28'>
            {saving ? <Loader2 className='h-4 w-4 animate-spin' /> : null}
            {saving ? 'Saving…' : 'Save changes'}
          </PermButton>
        </div>
      </footer>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Page                                                              */
/* ---------------------------------------------------------------- */

export default function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const activeId = ALL.some((s) => s.id === params.get('tab')) ? params.get('tab') : ALL[0].id;
  const active = ALL.find((s) => s.id === activeId);

  const [values, setValues] = useState(DEFAULTS);
  const [saved, setSaved] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  const [testEmail, setTestEmail] = useState('');
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [isSend, setIsSend] = useState(false);
  const [openExport, setOpenExport] = useState(false);

  // set one field of one section
  const set = (section, key) => (e) =>
    setValues((v) => ({ ...v, [section]: { ...v[section], [key]: e?.target ? e.target.value : e } }));
  const setTemplate = (tpl, key) => (e) =>
    setValues((v) => ({
      ...v,
      templates: { ...v.templates, [tpl]: { ...(v.templates[tpl] || {}), [key]: e.target.value } },
    }));

  const { tracking, whatsapp, smtp, contact, templates, razorpay, invoice } = values;

  const dirty = useMemo(
    () => Object.fromEntries(ALL.map((s) => [s.id, !same(values[s.id], saved[s.id])])),
    [values, saved],
  );
  const missingInvoice = INVOICE_REQUIRED.filter((f) => !String(invoice[f.key] || '').trim());

  useEffect(() => {
    (async () => {
      try {
        const res1 = await api().get('/api/settings');
        let data = extractSettingsData(res1);
        if (Object.keys(data).length === 0) {
          try {
            data = extractSettingsData(await api().get('/api/settings/global'));
          } catch {
            // ignore fallback miss
          }
        }
        const loaded = { ...DEFAULTS };
        if (Object.keys(data).length > 0) {
          loaded.tracking = { ...DEFAULTS.tracking, ...(data.tracking || {}) };
          loaded.whatsapp = { ...DEFAULTS.whatsapp, ...(data.whatsapp || {}) };
          loaded.contact = {
            ...DEFAULTS.contact,
            ...(data.footerContact || {}),
            email1: data?.footerContact?.email1 || data?.footerContact?.email || '',
            location1: data?.footerContact?.location1 || data?.footerContact?.location || '',
          };
          loaded.razorpay = { ...DEFAULTS.razorpay, ...(data.razorpay || {}) };
          loaded.invoice = { ...DEFAULTS.invoice, ...(data.invoice || {}) };
        }
        const res2 = await api().get('/api/smtp-settings');
        if (res2.data) loaded.smtp = res2.data;
        const res4 = await api().get('/api/emailMessages');
        if (res4.data) loaded.templates = { ...DEFAULTS.templates, ...res4.data };

        setValues(loaded);
        setSaved(loaded);
      } catch (e) {
        toast.error(`${e.message}`);
        console.error('Failed to load settings', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const SAVE = {
    tracking: () => api().put('/api/settings/global', { data: { tracking } }),
    whatsapp: () => api().put('/api/settings/global', { data: { whatsapp } }),
    smtp: () => api().put('/api/smtp-settings', smtp),
    contact: () => api().put('/api/settings/global', { data: { footerContact: contact } }),
    templates: () => api().put('/api/emailMessages', templates),
    razorpay: () => api().put('/api/settings/global', { data: { razorpay } }),
    invoice: () => api().put('/api/settings/global', { data: { invoice } }),
  };

  const save = async (id) => {
    setSaving(id);
    try {
      await SAVE[id]();
      toast.success(SUCCESS[id]);
      setSaved((s) => ({ ...s, [id]: values[id] }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(null);
    }
  };

  const sendTestEmail = async () => {
    try {
      setIsSend(true);
      const response = await api().post('/api/smtp-settings/send-test-email', {
        email: testEmail,
        smtpSettings: smtp,
      });
      if (response.data.success) {
        toast.success('Test email sent successfully!');
        setTestModalOpen(false);
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      toast.error('Failed to send test email.');
    } finally {
      setIsSend(false);
    }
  };

  const panelProps = (id) => ({
    section: ALL.find((s) => s.id === id),
    dirty: dirty[id],
    saving: saving === id,
    loading,
    onSave: () => save(id),
  });

  return (
    <div className='flex h-screen flex-col'>
      <Header
        title='Settings'
        right={
          <PermButton
            variant='outline'
            className='flex items-center gap-2'
            onClick={() => setOpenExport(true)}
            model='settings'
            action='update'>
            <IconHierarchy3 className='h-4 w-4' />
            Export Data
          </PermButton>
        }
      />

      <div className='flex-1 overflow-y-auto'>
        <div className='mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 md:grid-cols-[220px_minmax(0,1fr)] md:p-6'>
          {/* Section menu */}
          <nav aria-label='Settings sections' className='min-w-0 md:sticky md:top-0 md:self-start'>
            <div className='no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-col md:gap-4 md:overflow-visible md:px-0'>
              {GROUPS.map((group) => (
                <div key={group.label} className='flex shrink-0 gap-1 md:flex-col'>
                  <p className='hidden px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:block'>
                    {group.label}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const on = item.id === activeId;
                    const warn = item.id === 'invoice' && !loading && missingInvoice.length > 0;
                    return (
                      <button
                        key={item.id}
                        type='button'
                        onClick={() => setParams({ tab: item.id }, { replace: true })}
                        aria-current={on ? 'page' : undefined}
                        className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          on
                            ? 'bg-primary/10 font-semibold text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}>
                        <Icon size={17} className='shrink-0' />
                        <span className='flex-1 whitespace-nowrap'>{item.label}</span>
                        {dirty[item.id] ? (
                          <span className='h-2 w-2 rounded-full bg-amber-500' title='Unsaved changes' />
                        ) : warn ? (
                          <IconAlertTriangle size={15} className='text-amber-500' title='Missing details' />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </nav>

          {/* Active section */}
          <div className='min-w-0'>
            {activeId === 'contact' && (
              <Panel {...panelProps('contact')}>
                <SubHeading>Phone & email</SubHeading>
                <Field label='Phone 1'>
                  <Input placeholder='e.g. 98765 43210' value={contact.contact1 || ''} onChange={set('contact', 'contact1')} />
                </Field>
                <Field label='Phone 2'>
                  <Input placeholder='Optional' value={contact.contact2 || ''} onChange={set('contact', 'contact2')} />
                </Field>
                <Field label='Email 1'>
                  <Input type='email' placeholder='e.g. hello@yourdomain.com' value={contact.email1 || ''} onChange={set('contact', 'email1')} />
                </Field>
                <Field label='Email 2'>
                  <Input type='email' placeholder='Optional' value={contact.email2 || ''} onChange={set('contact', 'email2')} />
                </Field>
                <SubHeading>Addresses</SubHeading>
                <Field label='Address 1' className='sm:col-span-2'>
                  <Input value={contact.location1 || ''} onChange={set('contact', 'location1')} />
                </Field>
                <Field label='Address 2'>
                  <Input placeholder='Optional' value={contact.location2 || ''} onChange={set('contact', 'location2')} />
                </Field>
                <Field label='Address 3'>
                  <Input placeholder='Optional' value={contact.location3 || ''} onChange={set('contact', 'location3')} />
                </Field>
                <Field label='About text' hint='Short line about the company shown in the footer.' className='sm:col-span-2'>
                  <Textarea rows={3} value={contact.brief || ''} onChange={set('contact', 'brief')} />
                </Field>
              </Panel>
            )}

            {activeId === 'whatsapp' && (
              <Panel {...panelProps('whatsapp')}>
                <Field label='WhatsApp number' hint='With country code, e.g. 919876543210.'>
                  <Input value={whatsapp.number || ''} onChange={set('whatsapp', 'number')} />
                </Field>
                <Field label='Pre-filled message' hint='Text that appears when a visitor opens the chat.'>
                  <Input value={whatsapp.message || ''} onChange={set('whatsapp', 'message')} />
                </Field>
              </Panel>
            )}

            {activeId === 'smtp' && (
              <Panel
                {...panelProps('smtp')}
                extra={
                  <Button
                    variant='outline'
                    onClick={() => setTestModalOpen(true)}
                    disabled={loading}
                    title={dirty.smtp ? 'Uses the values on screen, even unsaved ones' : undefined}>
                    <IconSend size={16} /> Send test email
                  </Button>
                }>
                <SubHeading>Server</SubHeading>
                <Field label='SMTP host'>
                  <Input placeholder='e.g. smtp.gmail.com' value={smtp.host || ''} onChange={set('smtp', 'host')} />
                </Field>
                <div className='grid grid-cols-2 gap-4'>
                  <Field label='Port'>
                    <Input
                      type='number'
                      placeholder='587'
                      value={smtp.port || ''}
                      onChange={(e) => setValues((v) => ({ ...v, smtp: { ...v.smtp, port: parseInt(e.target.value) } }))}
                    />
                  </Field>
                  <Field label='Encryption'>
                    <Select value={smtp.encryption} onValueChange={set('smtp', 'encryption')}>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Encryption' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='none'>None</SelectItem>
                        <SelectItem value='ssl'>SSL</SelectItem>
                        <SelectItem value='tls'>TLS</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <Field label='Username' hint='Usually your full email address.'>
                  <Input autoComplete='off' value={smtp.username || ''} onChange={set('smtp', 'username')} />
                </Field>
                <Field label='Password'>
                  <SecretInput value={smtp.password || ''} onChange={set('smtp', 'password')} />
                </Field>
                <SubHeading>Sender</SubHeading>
                <Field label='From name' hint='Shown as the sender in the inbox.'>
                  <Input value={smtp.fromName || ''} onChange={set('smtp', 'fromName')} />
                </Field>
                <Field label='From email'>
                  <Input type='email' value={smtp.fromEmail || ''} onChange={set('smtp', 'fromEmail')} />
                </Field>
              </Panel>
            )}

            {activeId === 'templates' && (
              <Panel {...panelProps('templates')}>
                <SubHeading>Login code (OTP) email</SubHeading>
                <Field label='Subject' className='sm:col-span-2'>
                  <Input value={templates.otp?.subject || ''} onChange={setTemplate('otp', 'subject')} />
                </Field>
                <Field label='Body' hint={<Placeholders items={['{{name}}', '{{otp}}']} />} className='sm:col-span-2'>
                  <Textarea rows={6} className='font-mono text-[13px]' value={templates.otp?.body || ''} onChange={setTemplate('otp', 'body')} />
                </Field>
                <SubHeading>Coupon email</SubHeading>
                <Field label='Subject' className='sm:col-span-2'>
                  <Input value={templates.coupon_generic?.subject || ''} onChange={setTemplate('coupon_generic', 'subject')} />
                </Field>
                <Field
                  label='Body'
                  hint={<Placeholders items={['{{user.name}}', '{{user.email}}', '{{code}}', '{{discount}}', '{{expires}}']} />}
                  className='sm:col-span-2'>
                  <Textarea
                    rows={6}
                    className='font-mono text-[13px]'
                    placeholder='HTML or plain text'
                    value={templates.coupon_generic?.body || ''}
                    onChange={setTemplate('coupon_generic', 'body')}
                  />
                </Field>
              </Panel>
            )}

            {activeId === 'razorpay' && (
              <Panel {...panelProps('razorpay')}>
                <Field label='Key ID' hint='Starts with rzp_live_ or rzp_test_.'>
                  <Input autoComplete='off' value={razorpay.keyId || ''} onChange={set('razorpay', 'keyId')} />
                </Field>
                <Field label='Key secret'>
                  <SecretInput value={razorpay.keySecret || ''} onChange={set('razorpay', 'keySecret')} />
                </Field>
              </Panel>
            )}

            {activeId === 'invoice' && (
              <Panel {...panelProps('invoice')}>
                {!loading && missingInvoice.length > 0 && (
                  <div className='col-span-full flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200'>
                    <IconAlertTriangle size={18} className='mt-0.5 shrink-0' />
                    <span>
                      Needed for a proper GST invoice:{' '}
                      <b className='font-semibold'>{missingInvoice.map((f) => f.label).join(', ')}</b>
                    </span>
                  </div>
                )}
                <SubHeading>Business</SubHeading>
                <Field label='Company name *' className='sm:col-span-2'>
                  <Input value={invoice.companyName || ''} onChange={set('invoice', 'companyName')} />
                </Field>
                <Field label='Address' className='sm:col-span-2'>
                  <Textarea rows={2} value={invoice.companyAddress || ''} onChange={set('invoice', 'companyAddress')} />
                </Field>
                <Field label='Email'>
                  <Input type='email' value={invoice.companyEmail || ''} onChange={set('invoice', 'companyEmail')} />
                </Field>
                <Field label='Phone'>
                  <Input value={invoice.companyPhone || ''} onChange={set('invoice', 'companyPhone')} />
                </Field>
                <SubHeading>Tax</SubHeading>
                <Field label='GSTIN *'>
                  <Input className='uppercase' value={invoice.companyGST || ''} onChange={set('invoice', 'companyGST')} />
                </Field>
                <Field label='PAN'>
                  <Input className='uppercase' value={invoice.companyPAN || ''} onChange={set('invoice', 'companyPAN')} />
                </Field>
                <Field label='State *'>
                  <Input value={invoice.companyState || ''} onChange={set('invoice', 'companyState')} />
                </Field>
                <Field label='State code *' hint='e.g. 19 for West Bengal.'>
                  <Input value={invoice.companyStateCode || ''} onChange={set('invoice', 'companyStateCode')} />
                </Field>
                <Field label='GST % *' hint='e.g. 5 or 18.'>
                  <Input type='number' min='0' max='100' value={invoice.gstRate || ''} onChange={set('invoice', 'gstRate')} />
                </Field>
                <Field label='SAC code'>
                  <Input value={invoice.sacCode || ''} onChange={set('invoice', 'sacCode')} />
                </Field>
                <Field label='Default place of supply' hint='Optional.' className='sm:col-span-2'>
                  <Input value={invoice.placeOfSupply || ''} onChange={set('invoice', 'placeOfSupply')} />
                </Field>
                <SubHeading>Invoice text</SubHeading>
                <Field label='Terms and conditions' className='sm:col-span-2'>
                  <Textarea rows={4} value={invoice.termsAndConditions || ''} onChange={set('invoice', 'termsAndConditions')} />
                </Field>
              </Panel>
            )}

            {activeId === 'tracking' && (
              <Panel {...panelProps('tracking')}>
                <Field label='Google Tag Manager ID' hint='Looks like GTM-XXXXXXX.'>
                  <Input value={tracking.gtmId || ''} onChange={set('tracking', 'gtmId')} />
                </Field>
                <Field label='Facebook Pixel ID'>
                  <Input value={tracking.fbPixel || ''} onChange={set('tracking', 'fbPixel')} />
                </Field>
                <Field label='Extra scripts' className='sm:col-span-2'>
                  <Textarea rows={5} className='font-mono text-[13px]' value={tracking.extraScripts || ''} onChange={set('tracking', 'extraScripts')} />
                </Field>
              </Panel>
            )}

            {active && (
              <p className='mt-3 px-1 text-xs text-muted-foreground'>
                Changes apply to the live website once saved.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Test Email Modal */}
      <Dialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <DialogContent className='border-border'>
          <DialogHeader>
            <DialogTitle>Send a test email</DialogTitle>
          </DialogHeader>
          <Field label='Send to' hint='Uses the mail server values on screen.'>
            <Input
              type='email'
              placeholder='you@example.com'
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button onClick={sendTestEmail} disabled={isSend || !testEmail} className='w-full'>
              {isSend ? <Loader2 className='mr-2 h-4 w-4 animate-spin' /> : <IconSend size={16} />}
              {isSend ? 'Sending…' : 'Send test email'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ExportDialog openDialog={openExport} setOpenDialog={setOpenExport} />
    </div>
  );
}
