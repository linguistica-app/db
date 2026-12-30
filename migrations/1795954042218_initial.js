export const shorthands = {
	id: {
		type: 'BIGINT',
		primaryKey: true,
		sequenceGenerated: {
			precedence: 'ALWAYS',
		},
	},
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const up = async (pgm) => {
	pgm.createTable('sources', {
		id: 'id',
		name: {
			type: 'TEXT',
			notNull: true,
			unique: true,
		},
		type: {
			type: 'TEXT',
			notNull: true,
		},
	});

	pgm.createTable('chunks', {
		id: 'id',
		source: {
			type: 'BIGINT',
			references: 'sources',
			onDelete: 'CASCADE',
		},
		hash: {
			type: 'TEXT',
			unique: true,
			notNull: true,
		},
	});

	pgm.createType('word', {
		value: {
			type: 'TEXT',
			notNull: true,
		},
		normalized: {
			type: 'TEXT',
			notNull: true,
		},
		language: {
			type: 'VARCHAR(2)',
			notNull: true,
		},
		meta: {
			type: 'JSONB',
		},
	});

	pgm.createTable('definitions', {
		id: 'id',
		chunk: {
			type: 'BIGINT',
			references: 'chunks',
			onDelete: 'CASCADE',
		},
		word: {
			type: 'word',
			notNull: true,
		},
		definition: {
			type: 'TEXT',
			notNull: true,
		},
		source: {
			type: 'BIGINT',
			references: 'sources',
			onDelete: 'CASCADE',
		},
	});

	pgm.createTable('translations', {
		id: 'id',
		chunk: {
			type: 'BIGINT',
			references: 'chunks',
			onDelete: 'CASCADE',
		},
		a: {
			type: 'word',
			notNull: true,
		},
		b: {
			type: 'word',
			notNull: true,
		},
		source: {
			type: 'BIGINT',
			references: 'sources',
			onDelete: 'CASCADE',
		},
	});

	pgm.createTable('wotd', {
		id: 'id',
		time: {
			type: 'TIMESTAMP',
			notNull: true,
			default: pgm.func('current_timestamp'),
		},
		definition: {
			type: 'BIGINT',
			references: 'definitions',
			onDelete: 'CASCADE',
			notNull: true,
		},
	});

	pgm.createTable('history', {
		id: 'id',
		username: {
			type: 'TEXT',
			notNull: true,
		},
		word: {
			type: 'TEXT',
			notNull: true,
		},
		time: {
			type: 'TIMESTAMP',
			notNull: true,
			default: pgm.func('current_timestamp'),
		},
	});

	pgm.addConstraint('history', 'unique_user_history', {
		unique: ['username', 'word'],
	});

	pgm.createTable('quizzes', {
		id: 'id',
		username: {
			type: 'TEXT',
			notNull: true,
		},
		context: {
			type: 'TEXT',
			notNull: true,
		},
		language: {
			type: 'VARCHAR(2)',
			notNull: true,
		},
		difficulty: {
			type: 'VARCHAR(2)',
			notNull: true,
		},
		question_count: {
			type: 'INTEGER',
			notNull: true,
		},
		extra_instructions: {
			type: 'TEXT',
		},
		openai_response_id: {
			type: 'TEXT',
			notNull: true,
		},
		content: {
			type: 'JSONB',
		},
	});

	pgm.createTable('quiz_attempts', {
		id: 'id',
		username: {
			type: 'TEXT',
			notNull: true,
		},
		quiz: {
			type: 'BIGINT',
			references: 'quizzes',
			notNull: true,
		},
		response: {
			type: 'JSONB',
			notNull: true,
		},
		evaluation: {
			type: 'JSONB',
		},
		score: {
			type: 'FLOAT',
			default: 0.0,
		},
	});

	pgm.createExtension('pgcrypto', { ifNotExists: true });

	pgm.createTable('api_keys', {
		id: 'id',
		name: {
			type: 'TEXT',
		},
		username: {
			type: 'TEXT',
		},
		key: {
			type: 'TEXT',
			notNull: true,
			default: pgm.func("encode(gen_random_bytes(24), 'base64')"),
		},
	});

	pgm.createMaterializedView('mv_definitions', {}, 'SELECT * FROM definitions');
	pgm.createMaterializedView('mv_translations', {}, 'SELECT * FROM translations');
	pgm.createMaterializedView(
		'mv_words',
		{},
		`
            SELECT (word).normalized AS word FROM definitions
            UNION
            SELECT (a).normalized FROM translations
            UNION
            SELECT (b).normalized FROM translations
        `,
	);

	pgm.createIndex('mv_definitions', ['(word).normalized', 'source'], {
		name: 'idx_function_define',
	});

	pgm.createIndex('mv_translations', ['(a).normalized'], {
		name: 'idx_function_translate',
		include: ['a', 'b', 'source'],
	});

	pgm.createIndex('mv_words', ['word'], {
		name: 'idx_function_search',
		unique: true,
	});
};
