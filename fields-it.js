// Labels for the fields of the two STAC extensions behind the address search.
// The label strings are also the keys of the `fields` group in the locale files.
Registry.addExtension('address_index', 'Address Index');
Registry.addExtension('gazetteer', 'Gazetteer');

// Collection level.
Registry.addMetadataField('address_index:normalization', 'Normalization');
Registry.addMetadataField('gazetteer:normalization', 'Normalization');
Registry.addMetadataField('address_index:place_column', 'Place column');
Registry.addMetadataField('gazetteer:sort', 'Sort column');
Registry.addMetadataField('gazetteer:levels', { label: 'Levels', format: 'CSV' });

// Asset level.
Registry.addMetadataField('address_index:sort', { label: 'Sort columns', format: 'CSV' });
for (const prefix of ['address_index', 'gazetteer']) {
  Registry.addMetadataField(`${prefix}:row_groups`, 'Row groups');
  Registry.addMetadataField(`${prefix}:row_group_rows`, 'Rows per row group');
  Registry.addMetadataField(`${prefix}:footer_metadata_bytes`, {
    label: 'Footer size',
    format: 'FileSize'
  });
}
