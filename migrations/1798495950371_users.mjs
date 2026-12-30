/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
	pgm.createTable('users', {
		username: {
			primaryKey: true,
			type: 'TEXT',
			unique: true,
			notNull: true,
		},
		email: {
			type: 'TEXT',
			unique: true,
			notNull: true,
		},
		profile: {
			type: 'JSONB',
			notNull: true,
			default: '{}',
		},
	});
};
