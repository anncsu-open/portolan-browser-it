<template>
  <section class="address-search mb-4" :aria-labelledby="headingId">
    <h2 :id="headingId" class="h5">{{ $t('addressSearch.title') }}</h2>
    <p v-if="unsupported" class="address-search-unsupported text-muted" role="status">
      {{ unsupportedText }}
    </p>
    <template v-else-if="ready">
      <div ref="map" class="address-search-map"></div>
      <p class="address-search-result mt-2 mb-0" role="status" aria-live="polite">
        <template v-if="selected">
          <strong>{{ selected.label }}</strong>
          <template v-if="selected.type === 'address'">
            <span class="address-search-detail">
              {{ $t('addressSearch.coordinates') }} {{ coordinates }}
            </span>
            <span class="address-search-detail">
              {{ $t('addressSearch.istat') }} {{ selected.codiceIstat }}
            </span>
            <span class="address-search-detail">
              {{ $t('addressSearch.accessPoint') }} {{ selected.id }}
            </span>
            <span v-if="selected.outOfBounds" class="address-search-detail">
              {{ $t('addressSearch.outOfBounds') }}
            </span>
          </template>
        </template>
      </p>
    </template>
  </section>
</template>

<script>
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import configureBasemap from '../../basemaps.config.js';
import { openFromCollection, AddressSearchControl } from './vendor/anncsu-geocoder.js';

const BACKGROUND_STYLE = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#f2f2f2' } }],
};

let counter = 0;

export default {
  name: 'AddressSearch',
  data() {
    return {
      headingId: `address-search-title-${++counter}`,
      ready: false,
      unsupported: null,
      detail: '',
      selected: null,
    };
  },
  computed: {
    data() {
      return this.$store.state.data;
    },
    coordinates() {
      const [lon, lat] = this.selected.point;
      return `${lon.toFixed(5)}, ${lat.toFixed(5)}`;
    },
    unsupportedText() {
      if (this.unsupported === 'unreachable') {
        return this.$t('addressSearch.unreachable', { detail: this.detail });
      }
      if (this.unsupported === 'map-failed') {
        return this.$t('addressSearch.mapFailed', { detail: this.detail });
      }
      return this.$t(
        this.unsupported === 'several-comuni'
          ? 'addressSearch.severalComuni'
          : 'addressSearch.noExtension',
      );
    },
  },
  watch: {
    data(next, previous) {
      if (next && next !== previous) {
        this.open();
      }
    },
  },
  mounted() {
    this.open();
  },
  beforeUnmount() {
    this.teardown();
  },
  methods: {
    teardown() {
      this.controller?.abort();
      this.controller = null;
      this.map?.remove();
      this.map = null;
      this.ready = false;
      this.unsupported = null;
      this.selected = null;
    },
    async open() {
      // Whatever goes wrong below ends in the panel's own message; nothing
      // rejects out of a watcher or the mounted hook.
      try {
        await this.openSearch();
      } catch (error) {
        this.unsupported = 'unreachable';
        this.detail = String(error?.message ?? error);
      }
    },
    async openSearch() {
      this.teardown();
      const data = this.data;
      if (!data || typeof data.getAbsoluteUrl !== 'function') {
        return;
      }
      const controller = new AbortController();
      this.controller = controller;
      let result;
      try {
        result = await openFromCollection(data.getAbsoluteUrl(), { signal: controller.signal });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        this.unsupported = 'unreachable';
        this.detail = String(error?.message ?? error);
        return;
      }
      if (controller.signal.aborted) {
        return;
      }
      if (!('search' in result)) {
        this.unsupported = result.unsupported;
        this.detail = result.detail ?? '';
        return;
      }
      this.ready = true;
      await this.$nextTick();
      if (controller.signal.aborted || !this.$refs.map) {
        return;
      }
      try {
        this.createMap(result.search, data);
      } catch (error) {
        // No WebGL, or the control could not be built: say so instead of
        // leaving an empty map box.
        this.map?.remove();
        this.map = null;
        this.ready = false;
        this.unsupported = 'map-failed';
        this.detail = String(error?.message ?? error);
      }
    },
    basemapStyle(data) {
      try {
        const entries = configureBasemap(data) ?? [];
        return entries.find((entry) => entry.url)?.url ?? null;
      } catch {
        return null;
      }
    },
    createMap(search, data) {
      const url = this.basemapStyle(data);
      const map = new maplibregl.Map({
        container: this.$refs.map,
        style: url ?? BACKGROUND_STYLE,
        center: [12.5, 42],
        zoom: 4,
      });
      this.map = map;
      if (url) {
        // A style that fails to load leaves the map blank; switch to the
        // plain background once, before the first style has loaded.
        const onError = () => {
          if (!map.isStyleLoaded()) {
            map.off('error', onError);
            map.setStyle(BACKGROUND_STYLE);
          }
        };
        map.on('error', onError);
        map.once('load', () => map.off('error', onError));
      }
      const bbox = this.extent(data);
      if (bbox) {
        map.fitBounds(bbox, { animate: false, padding: 20 });
      }
      const control = new AddressSearchControl({
        search,
        strings: {
          label: this.$t('addressSearch.label'),
          placeholder: this.$t('addressSearch.placeholder'),
          noResults: this.$t('addressSearch.noResults'),
          error: this.$t('addressSearch.error'),
        },
      });
      control.on('select', (found) => {
        this.selected = found;
      });
      control.on('clear', () => {
        this.selected = null;
      });
      map.addControl(control, 'top-left');
    },
    extent(data) {
      const raw = data.getRawBoundingBoxes?.()[0];
      if (!Array.isArray(raw)) {
        return null;
      }
      const box = raw.length === 6 ? [raw[0], raw[1], raw[3], raw[4]] : raw.slice(0, 4);
      return box.every(Number.isFinite) ? box : null;
    },
  },
};
</script>

<style>
.address-search-map {
  width: 100%;
  height: 360px;
  border: 1px solid var(--bs-border-color, #ccc);
}
.address-search-detail {
  margin-left: 0.75rem;
}
</style>
