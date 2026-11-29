// Decides whether the address search panel is shown. It reads only the
// collection's stac_extensions and imports nothing, because it runs on every
// page; the geocoder bundle loads only with the component.
const ADDRESS_INDEX = /\/address-index\/v0\.[^/]+\/schema\.json$/;
const GAZETTEER = /\/gazetteer\/v1\.[^/]+\/schema\.json$/;

export default function addressSearchCondition({ data }) {
  const extensions = data?.stac_extensions;
  if (!Array.isArray(extensions)) {
    return false;
  }
  return extensions.some(
    (url) => typeof url === 'string' && (ADDRESS_INDEX.test(url) || GAZETTEER.test(url)),
  );
}
