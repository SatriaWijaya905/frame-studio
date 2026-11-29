import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);

function createLoader(supabaseMockFactory) {
  const moduleCache = new Map();

  function resolveSource(request, parentFile) {
    const base = request.startsWith('@/')
      ? path.join(projectRoot, 'src', request.slice(2))
      : path.resolve(path.dirname(parentFile), request);
    const candidates = path.extname(base)
      ? [base]
      : [`${base}.ts`, `${base}.tsx`, `${base}.js`];
    return candidates.find((candidate) => existsSync(candidate));
  }

  function loadSource(sourcePath) {
    const resolvedPath = path.resolve(projectRoot, sourcePath);
    if (moduleCache.has(resolvedPath)) {
      return moduleCache.get(resolvedPath).exports;
    }

    const moduleRecord = { exports: {} };
    moduleCache.set(resolvedPath, moduleRecord);
    const source = readFileSync(resolvedPath, 'utf8');
    const output = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText;

    const localRequire = (request) => {
      if (request === '@/lib/supabase') {
        return { supabase: supabaseMockFactory() };
      }
      if (request === 'framer-motion') {
        const motionProxy = new Proxy(
          {},
          {
            get: (_target, tag) => {
              return function MotionTag({
                children,
                initial: _initial,
                animate: _animate,
                exit: _exit,
                whileInView: _whileInView,
                viewport: _viewport,
                transition: _transition,
                ...rest
              }) {
                return React.createElement(String(tag), rest, children);
              };
            },
          },
        );
        return {
          motion: motionProxy,
          AnimatePresence: ({ children }) =>
            React.createElement(React.Fragment, null, children),
        };
      }
      const dependencyPath = resolveSource(request, resolvedPath);
      return dependencyPath ? loadSource(dependencyPath) : require(request);
    };

    new Function('require', 'module', 'exports', output)(
      localRequire,
      moduleRecord,
      moduleRecord.exports,
    );
    return moduleRecord.exports;
  }

  return { loadSource };
}

test('1 & 2. Booking Hubungi Admin button opens CustomServiceModal and modal supports closing', () => {
  const bookingSource = readFileSync(
    path.join(projectRoot, 'src/app/booking/page.tsx'),
    'utf8',
  );
  assert.match(bookingSource, /id="custom-service-contact-btn"/);
  assert.match(
    bookingSource,
    /onClick=\{\(\) => setIsCustomServiceModalOpen\(true\)\}/,
  );
  assert.doesNotMatch(bookingSource, /https:\/\/wa\.me\//);

  const { loadSource } = createLoader(() => ({}));
  const { default: CustomServiceModal } = loadSource(
    'src/components/booking/CustomServiceModal.tsx',
  );

  const closedHtml = renderToStaticMarkup(
    React.createElement(CustomServiceModal, {
      isOpen: false,
      onClose: () => {},
    }),
  );
  assert.equal(closedHtml, '');

  const openHtml = renderToStaticMarkup(
    React.createElement(CustomServiceModal, {
      isOpen: true,
      onClose: () => {},
    }),
  );
  assert.match(openHtml, /Konsultasi Layanan Khusus/);
  assert.match(openHtml, /aria-label="Tutup modal"/);
  assert.match(openHtml, />Batal</);
  assert.match(openHtml, />Kirim Pesan</);
});

test('3. CustomServiceModal pre-fills customer data from booking Step 1', () => {
  const bookingSource = readFileSync(
    path.join(projectRoot, 'src/app/booking/page.tsx'),
    'utf8',
  );
  assert.match(bookingSource, /initialCustomerData=\{\{/);
  assert.match(bookingSource, /name: formData\.name/);
  assert.match(bookingSource, /email: formData\.email/);
  assert.match(bookingSource, /whatsapp: formData\.whatsapp/);

  const modalSource = readFileSync(
    path.join(projectRoot, 'src/components/booking/CustomServiceModal.tsx'),
    'utf8',
  );
  assert.match(modalSource, /initialCustomerData\?\.name/);
  assert.match(modalSource, /initialCustomerData\?\.email/);
  assert.match(modalSource, /initialCustomerData\?\.whatsapp/);
  assert.match(modalSource, /initialCustomerData\?\.date/);

  const { loadSource } = createLoader(() => ({}));
  const { default: CustomServiceModal } = loadSource(
    'src/components/booking/CustomServiceModal.tsx',
  );
  const addonConsultationHtml = renderToStaticMarkup(
    React.createElement(CustomServiceModal, {
      isOpen: true,
      onClose: () => {},
      initialConsultationData: {
        customServiceType: 'Konsultasi add-on Keluarga',
        description: 'Saya membutuhkan tambahan durasi sesi.',
      },
    }),
  );
  assert.match(addonConsultationHtml, /Konsultasi Kebutuhan Tambahan/);
  assert.match(addonConsultationHtml, /Konsultasi add-on Keluarga/);
  assert.match(addonConsultationHtml, /Saya membutuhkan tambahan durasi sesi\./);
});

test('4. Form validation works for both CustomServiceModal and ContactForm', () => {
  const { loadSource } = createLoader(() => ({}));
  const {
    validateCustomConsultationForm,
    validateContactForm,
    CUSTOM_SERVICE_OPTION_VALUE,
  } = loadSource('src/services/contactMessageService.ts');

  const modalErrors = validateCustomConsultationForm({
    name: '',
    email: 'invalid-email',
    whatsapp: '',
    date: '',
    customServiceType: '',
    description: '',
  });
  assert.equal(modalErrors.name, 'Nama lengkap wajib diisi');
  assert.equal(modalErrors.email, 'Format email tidak valid');
  assert.equal(modalErrors.whatsapp, 'Nomor WhatsApp wajib diisi');
  assert.equal(
    modalErrors.customServiceType,
    'Jenis atau kebutuhan fotografi khusus wajib diisi',
  );
  assert.equal(modalErrors.description, 'Deskripsi kebutuhan wajib diisi');
  assert.equal(modalErrors.date, undefined);

  const validModalErrors = validateCustomConsultationForm({
    name: 'Ayu Lestari',
    email: 'ayu@example.com',
    whatsapp: '08123456789',
    date: '',
    customServiceType: 'Foto Produk Makanan',
    description: 'Butuh 20 foto menu restoran.',
  });
  assert.deepEqual(validModalErrors, {});

  const contactCustomErrors = validateContactForm({
    name: 'Budi',
    email: 'budi@example.com',
    whatsapp: '08123456789',
    service: CUSTOM_SERVICE_OPTION_VALUE,
    customServiceType: '',
    date: '2026-12-01',
    message: 'Detail kebutuhan',
  });
  assert.equal(
    contactCustomErrors.customServiceType,
    'Jenis fotografi yang dibutuhkan wajib diisi',
  );
});

test('5 & 6. submitContactMessage handles success and error with mocked Supabase client', async () => {
  const insertedRows = [];
  const successMockClient = {
    from(table) {
      assert.equal(table, 'contact_messages');
      return {
        async insert(payload) {
          insertedRows.push(payload);
          return { error: null };
        },
      };
    },
  };

  const failureMockClient = {
    from() {
      return {
        async insert() {
          return { error: { message: 'RLS policy violation' } };
        },
      };
    },
  };

  const { loadSource } = createLoader(() => successMockClient);
  const { buildContactMessagePayload, submitContactMessage } = loadSource(
    'src/services/contactMessageService.ts',
  );

  const payload = buildContactMessagePayload({
    name: 'Sinta Dewi',
    email: 'sinta@example.com',
    whatsapp: '08951234567',
    date: '',
    service: 'Layanan Khusus',
    customServiceType: 'Fotografi Interior',
    message: 'Ingin foto ruang cafe baru.',
    source: 'booking_modal',
  });

  const okRes = await submitContactMessage(payload, successMockClient);
  assert.equal(okRes.error, null);
  assert.equal(insertedRows.length, 1);
  assert.equal(insertedRows[0].status, 'Baru');
  assert.equal(insertedRows[0].shooting_date, null);
  assert.equal(insertedRows[0].service, 'Layanan Khusus — Fotografi Interior');

  const errRes = await submitContactMessage(payload, failureMockClient);
  assert.ok(errRes.error instanceof Error);
  assert.equal(errRes.error.message, 'RLS policy violation');
});

test('7, 8, 9. ContactForm dropdown has 9 regular services + Lainnya / Layanan Khusus and toggles extra field', () => {
  const { loadSource } = createLoader(() => ({}));
  const {
    CONTACT_SERVICE_OPTIONS,
    CONTACT_REGULAR_SERVICES,
    CUSTOM_SERVICE_OPTION_VALUE,
  } = loadSource('src/services/contactMessageService.ts');

  assert.deepEqual(Array.from(CONTACT_REGULAR_SERVICES), [
    'Wedding',
    'Prewedding',
    'Wisuda',
    'Keluarga',
    'Personal Branding',
    'Produk & UMKM',
    'Pas Foto',
    'Korporat',
    'Event',
  ]);
  assert.equal(CUSTOM_SERVICE_OPTION_VALUE, 'Lainnya / Layanan Khusus');
  assert.equal(CONTACT_SERVICE_OPTIONS.length, 10);

  const { default: ContactForm } = loadSource(
    'src/components/contact/ContactForm.tsx',
  );
  const html = renderToStaticMarkup(React.createElement(ContactForm));

  for (const opt of CONTACT_SERVICE_OPTIONS) {
    const escapedOpt = opt.replaceAll('&', '&amp;');
    assert.ok(
      html.includes(`>${escapedOpt}<`),
      `Dropdown option "${opt}" should be rendered`,
    );
  }

  // Regular/initial state does NOT show the additional field
  assert.doesNotMatch(html, /Jenis Fotografi yang Dibutuhkan/);

  // Verify conditional rendering logic exists for Lainnya / Layanan Khusus
  const contactSource = readFileSync(
    path.join(projectRoot, 'src/components/contact/ContactForm.tsx'),
    'utf8',
  );
  assert.match(contactSource, /isCustomServiceSelected && \(/);
  assert.match(contactSource, /Jenis Fotografi yang Dibutuhkan/);
});

test('10. Selected regular and special services are formatted properly for contact_messages', () => {
  const { loadSource } = createLoader(() => ({}));
  const { buildContactMessagePayload, CUSTOM_SERVICE_OPTION_VALUE } =
    loadSource('src/services/contactMessageService.ts');

  for (const regular of ['Wedding', 'Wisuda', 'Pas Foto']) {
    const payload = buildContactMessagePayload({
      name: 'Rina',
      email: 'rina@example.com',
      whatsapp: '08123',
      date: '2026-12-10',
      service: regular,
      message: 'Mohon info jadwal.',
      source: 'contact_page',
    });
    assert.equal(payload.service, regular);
    assert.equal(payload.message, 'Mohon info jadwal.');
    assert.equal(payload.status, 'Baru');
  }

  const customPayload = buildContactMessagePayload({
    name: 'Rina',
    email: 'rina@example.com',
    whatsapp: '08123',
    date: '2026-12-10',
    service: CUSTOM_SERVICE_OPTION_VALUE,
    customServiceType: 'Foto Komunitas',
    message: 'Acara gathering 40 orang.',
    source: 'contact_page',
  });
  assert.equal(customPayload.service, 'Layanan Khusus — Foto Komunitas');
  assert.match(customPayload.message, /Jenis Fotografi: Foto Komunitas/);
  assert.match(customPayload.message, /Acara gathering 40 orang\./);
});

test('11. AdminContactMessagesPage distinguishes Layanan Khusus from regular messages', () => {
  const { loadSource } = createLoader(() => ({
    from() {
      return {
        select() {
          return {
            order: async () => ({ data: [], error: null }),
          };
        },
      };
    },
  }));

  const { parseSpecialServiceDisplay } = loadSource(
    'src/services/contactMessageService.ts',
  );
  assert.deepEqual(parseSpecialServiceDisplay('Wedding'), {
    isSpecial: false,
    label: 'Wedding',
    detail: null,
  });
  assert.deepEqual(
    parseSpecialServiceDisplay('Layanan Khusus — Foto Produk Makanan'),
    {
      isSpecial: true,
      label: 'Layanan Khusus',
      detail: 'Foto Produk Makanan',
    },
  );

  const adminSource = readFileSync(
    path.join(projectRoot, 'src/app/admin/contact-messages/page.tsx'),
    'utf8',
  );
  assert.match(adminSource, /parseSpecialServiceDisplay/);
  assert.match(adminSource, /serviceInfo\.isSpecial/);

  const { default: AdminContactMessagesPage } = loadSource(
    'src/app/admin/contact-messages/page.tsx',
  );
  const html = renderToStaticMarkup(
    React.createElement(AdminContactMessagesPage),
  );
  assert.match(html, /Pesan Masuk/);
});

test('12. Modal and ContactForm include responsive mobile layout classes', () => {
  const { loadSource } = createLoader(() => ({}));
  const { default: CustomServiceModal } = loadSource(
    'src/components/booking/CustomServiceModal.tsx',
  );
  const { default: ContactForm } = loadSource(
    'src/components/contact/ContactForm.tsx',
  );

  const modalHtml = renderToStaticMarkup(
    React.createElement(CustomServiceModal, {
      isOpen: true,
      onClose: () => {},
    }),
  );
  assert.match(modalHtml, /max-h-\[90vh\]/);
  assert.match(modalHtml, /overflow-y-auto/);
  assert.match(modalHtml, /grid-cols-1 gap-4 sm:grid-cols-2/);
  assert.match(modalHtml, /flex-col-reverse.*sm:flex-row/);

  const contactHtml = renderToStaticMarkup(React.createElement(ContactForm));
  assert.match(contactHtml, /grid-cols-1 sm:grid-cols-2/);
});
