import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function resolveSource(request, parentFile) {
  const base = request.startsWith('@/') ? path.join(projectRoot, 'src', request.slice(2)) : path.resolve(path.dirname(parentFile), request);
  const candidates = path.extname(base) ? [base] : [`${base}.ts`, `${base}.tsx`, `${base}.js`];
  return candidates.find((candidate) => existsSync(candidate));
}

function loadSource(sourcePath) {
  const resolvedPath = path.resolve(projectRoot, sourcePath);
  const source = readFileSync(resolvedPath, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const moduleRecord = { exports: {} };
  const localRequire = (request) => {
    if (request === '@/components/ui/dialog') {
      const React = require('react');
      return {
        Dialog: ({ children }) => React.createElement('div', { 'data-dialog-root': true }, children),
        DialogContent: ({ children, ...props }) => {
          const contentProps = { ...props };
          delete contentProps.showCloseButton;
          return React.createElement(
            'section',
            { ...contentProps, role: 'dialog', 'aria-modal': 'true' },
            children,
          );
        },
        DialogTitle: (props) => React.createElement('h2', props),
      };
    }
    const dependencyPath = resolveSource(request, resolvedPath);
    return dependencyPath ? loadSource(dependencyPath) : require(request);
  };
  new Function('require', 'module', 'exports', output)(localRequire, moduleRecord, moduleRecord.exports);
  return moduleRecord.exports;
}

const {
  SERVICE_LOCATION_OPTIONS,
  createLocationSelectionState,
  reduceLocationSelection,
} = loadSource('src/utils/bookingLocationSelection.ts');

test('choosing Studio or Outdoor opens the matching pending confirmation without applying it', () => {
  const studio = reduceLocationSelection(createLocationSelectionState(), {
    type: 'request',
    location: 'Studio',
  });
  const outdoor = reduceLocationSelection(createLocationSelectionState(), {
    type: 'request',
    location: 'Outdoor',
  });

  assert.deepEqual(studio, { selectedLocation: '', pendingLocation: 'Studio' });
  assert.deepEqual(outdoor, { selectedLocation: '', pendingLocation: 'Outdoor' });
});

test('accepting the terms applies the pending location', () => {
  const pending = reduceLocationSelection(createLocationSelectionState(), {
    type: 'request',
    location: 'Outdoor',
  });

  assert.deepEqual(reduceLocationSelection(pending, { type: 'accept' }), {
    selectedLocation: 'Outdoor',
    pendingLocation: null,
  });
});

test('cancelling or closing preserves the previous location and approved choices do not reopen', () => {
  const pending = reduceLocationSelection(createLocationSelectionState('Studio'), {
    type: 'request',
    location: 'Outdoor',
  });
  const approved = reduceLocationSelection(pending, { type: 'cancel' });

  assert.deepEqual(approved, {
    selectedLocation: 'Studio',
    pendingLocation: null,
  });
  assert.equal(reduceLocationSelection(approved, { type: 'request', location: 'Studio' }), approved);
});

test('Pas Foto stays Studio-only and other service location options are unchanged', () => {
  assert.deepEqual(SERVICE_LOCATION_OPTIONS['pas-foto'], ['Studio']);
  assert.equal(SERVICE_LOCATION_OPTIONS['pas-foto'].includes('Outdoor'), false);
  assert.deepEqual(SERVICE_LOCATION_OPTIONS.wedding, ['Venue pilihan Anda']);
  assert.deepEqual(SERVICE_LOCATION_OPTIONS.korporat, ['Studio', 'Kantor']);
  assert.deepEqual(SERVICE_LOCATION_OPTIONS.event, ['Lokasi Acara']);
});

test('the terms dialog renders each Studio and Outdoor requirement with accessible actions', () => {
  const React = require('react');
  const ReactDOMServer = require('react-dom/server');
  const { default: LocationTermsModal } = loadSource('src/components/booking/LocationTermsModal.tsx');
  const renderModal = (location) => ReactDOMServer.renderToStaticMarkup(
    React.createElement(LocationTermsModal, {
      location,
      onAccept() {},
      onCancel() {},
    }),
  );
  const studioMarkup = renderModal('Studio');
  const outdoorMarkup = renderModal('Outdoor');

  assert.match(studioMarkup, /Ketentuan Pemotretan di Studio/);
  assert.match(studioMarkup, /Pemotretan dilakukan langsung di studio Frame Studio/);
  assert.match(studioMarkup, /sesuai tanggal dan waktu yang telah dipilih/);
  assert.match(studioMarkup, /jam operasional dan ketersediaan studio/);
  assert.match(studioMarkup, /10–15 menit/);
  assert.match(studioMarkup, /Perubahan jadwal harus dikomunikasikan/);
  assert.match(studioMarkup, /Saya Mengerti, Lanjutkan/);
  assert.match(studioMarkup, /Batal/);
  assert.match(studioMarkup, /Tutup ketentuan lokasi/);
  assert.match(outdoorMarkup, /grid-rows-\[auto_minmax\(0,1fr\)_auto\]/);
  assert.match(outdoorMarkup, /overflow-y-auto/);
  assert.match(outdoorMarkup, /Ketentuan Pemotretan Outdoor/);
  assert.match(outdoorMarkup, /alamat atau titik lokasi pemotretan secara lengkap dan benar/);
  assert.match(outdoorMarkup, /mendapatkan persetujuan admin terlebih dahulu/);
  assert.match(outdoorMarkup, /menunggu persetujuan/);
  assert.match(outdoorMarkup, /Batas pembayaran 24 jam mulai berjalan setelah jadwal Outdoor disetujui oleh admin/);
  assert.match(outdoorMarkup, /biaya transportasi, tiket masuk, dan izin lokasi/);
  assert.match(outdoorMarkup, /role="dialog"/);
  assert.match(outdoorMarkup, /aria-modal="true"/);
});
