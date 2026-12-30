/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
	pgm.createExtension('pg_trgm', { ifNotExists: true });

	pgm.dropIndex('mv_words', ['word'], {
		name: 'idx_function_search',
	});

	pgm.addIndex('mv_words', [{ name: 'word', opclass: 'text_pattern_ops' }], {
		name: 'idx_function_search',
		unique: true,
	});

	pgm.addIndex('mv_words', [{ name: 'word', opclass: 'gin_trgm_ops' }], {
		name: 'idx_function_search_fuzzy',
		method: 'gin',
	});
};
