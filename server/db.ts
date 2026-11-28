import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'aura.db');
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function ensureColumn(table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      status TEXT NOT NULL DEFAULT 'active',
      phone_code TEXT NOT NULL DEFAULT '+977',
      phone TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT 'Nepal',
      avatar_url TEXT NOT NULL DEFAULT '',
      plan TEXT NOT NULL DEFAULT 'free',
      subscription_status TEXT NOT NULL DEFAULT 'free',
      free_messages_allowed INTEGER NOT NULL DEFAULT 15,
      free_messages_used INTEGER NOT NULL DEFAULT 0,
      token_allowance INTEGER,
      tokens_used INTEGER NOT NULL DEFAULT 0,
      current_period_start TEXT,
      current_period_end TEXT,
      referral_code TEXT UNIQUE NOT NULL,
      referred_by TEXT,
      email_verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      device_info TEXT NOT NULL DEFAULT 'Web Browser',
      ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS app_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      language TEXT NOT NULL DEFAULT 'en',
      appearance TEXT NOT NULL DEFAULT 'light',
      accent_color TEXT NOT NULL DEFAULT '#16A36A',
      font_family TEXT NOT NULL DEFAULT 'Google Sans Flex',
      read_aloud_voice TEXT NOT NULL DEFAULT 'female',
      compact_sidebar INTEGER NOT NULL DEFAULT 0,
      show_model_labels INTEGER NOT NULL DEFAULT 1,
      reduce_animation INTEGER NOT NULL DEFAULT 0,
      default_landing_page TEXT NOT NULL DEFAULT 'newchat',
      default_chat_model TEXT NOT NULL DEFAULT 'auto',
      enter_to_send INTEGER NOT NULL DEFAULT 1,
      auto_save INTEGER NOT NULL DEFAULT 1,
      memory_enabled INTEGER NOT NULL DEFAULT 0,
      notifications_json TEXT NOT NULL DEFAULT '{"email":true,"updates":true,"usage":true,"generations":true,"subscription":true}',
      ai_preferences_json TEXT NOT NULL DEFAULT '{"autoMode":true,"fallbackEnabled":true,"providerOrder":["google","nvidia","openai","anthropic","deepseek","mistral","xai","qwen","perplexity"],"disabledProviders":[]}',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_memory (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Preference',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS providers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      gateway TEXT NOT NULL,
      logo_path TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      priority INTEGER NOT NULL DEFAULT 10,
      base_url TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS models (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      provider_key TEXT NOT NULL,
      gateway TEXT NOT NULL,
      display_name TEXT NOT NULL,
      model_id TEXT NOT NULL,
      api_type TEXT NOT NULL DEFAULT 'chat',
      cost_class TEXT NOT NULL DEFAULT 'paid',
      capabilities_json TEXT NOT NULL DEFAULT '[]',
      categories_json TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 0,
      premium INTEGER NOT NULL DEFAULT 0,
      priority INTEGER NOT NULL DEFAULT 10,
      max_output_tokens INTEGER NOT NULL DEFAULT 8192,
      input_cost REAL,
      output_cost REAL,
      pricing_verified_at TEXT,
      locked_reason TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT,
      expert_id TEXT,
      title TEXT NOT NULL,
      model_id TEXT NOT NULL DEFAULT 'auto',
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      model_id TEXT,
      provider TEXT,
      attachments_json TEXT NOT NULL DEFAULT '[]',
      tokens_in INTEGER NOT NULL DEFAULT 0,
      tokens_out INTEGER NOT NULL DEFAULT 0,
      latency_ms INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      instructions TEXT NOT NULL DEFAULT '',
      use_account_memory INTEGER NOT NULL DEFAULT 1,
      archived INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_files (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      text_extract TEXT NOT NULL DEFAULT '',
      data_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS library_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content_json TEXT NOT NULL DEFAULT '{}',
      preview_url TEXT NOT NULL DEFAULT '',
      favourite INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS custom_experts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      description TEXT NOT NULL DEFAULT '',
      instructions TEXT NOT NULL,
      model_id TEXT NOT NULL DEFAULT 'auto',
      avatar_color TEXT NOT NULL DEFAULT '#16A36A',
      avatar_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comparisons (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      prompt TEXT NOT NULL,
      models_json TEXT NOT NULL DEFAULT '[]',
      results_json TEXT NOT NULL DEFAULT '[]',
      winner_model_id TEXT,
      winner_category TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS usage_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      request_id TEXT,
      model_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      gateway TEXT NOT NULL,
      tokens_in INTEGER,
      tokens_out INTEGER,
      total_tokens INTEGER,
      usage_reported INTEGER NOT NULL DEFAULT 0,
      message_counted INTEGER NOT NULL DEFAULT 0,
      reported_cost REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'success',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      referrer_user_id TEXT NOT NULL,
      referred_user_id TEXT,
      referred_email TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reward_tokens INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (referrer_user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS subscription_plans (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      currency TEXT NOT NULL DEFAULT 'USD',
      billing_interval TEXT NOT NULL DEFAULT 'monthly',
      monthly_price REAL,
      yearly_price REAL,
      message_limit INTEGER,
      token_limit INTEGER,
      model_entitlements_json TEXT NOT NULL DEFAULT '[]',
      features_json TEXT NOT NULL DEFAULT '[]',
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 10,
      admin_configured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS promotions (
      code TEXT PRIMARY KEY,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_amount REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'USD',
      start_date TEXT,
      expires_date TEXT,
      usage_limit INTEGER,
      times_used INTEGER NOT NULL DEFAULT 0,
      eligible_plans_json TEXT NOT NULL DEFAULT '[]',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'stripe',
      provider_customer_id TEXT NOT NULL DEFAULT '',
      provider_subscription_id TEXT NOT NULL DEFAULT '',
      billing_interval TEXT NOT NULL DEFAULT 'monthly',
      status TEXT NOT NULL,
      cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL,
      renewal_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plan_id TEXT NOT NULL DEFAULT '',
      provider TEXT NOT NULL DEFAULT 'stripe',
      provider_payment_id TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL,
      promo_code TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS webhook_events (
      event_id TEXT PRIMARY KEY,
      provider TEXT NOT NULL DEFAULT 'stripe',
      event_type TEXT NOT NULL,
      processed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS connected_accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      account_label TEXT NOT NULL,
      scopes TEXT NOT NULL DEFAULT '',
      connected_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS published_sites (
      slug TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      html TEXT NOT NULL,
      css TEXT NOT NULL,
      js TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS media_jobs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      prompt TEXT NOT NULL,
      model_id TEXT NOT NULL,
      params_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL,
      error_message TEXT NOT NULL DEFAULT '',
      output_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  runSchemaMigrations();
  seedInitialData();
}

function runSchemaMigrations() {
  ensureColumn('users', 'subscription_status', `TEXT NOT NULL DEFAULT 'free'`);
  ensureColumn('users', 'free_messages_allowed', `INTEGER NOT NULL DEFAULT 15`);
  ensureColumn('users', 'free_messages_used', `INTEGER NOT NULL DEFAULT 0`);
  ensureColumn('users', 'token_allowance', `INTEGER`);
  ensureColumn('users', 'tokens_used', `INTEGER NOT NULL DEFAULT 0`);
  ensureColumn('users', 'current_period_start', `TEXT`);
  ensureColumn('users', 'current_period_end', `TEXT`);

  ensureColumn('usage_logs', 'request_id', `TEXT`);
  ensureColumn('usage_logs', 'total_tokens', `INTEGER`);
  ensureColumn('usage_logs', 'usage_reported', `INTEGER NOT NULL DEFAULT 0`);
  ensureColumn('usage_logs', 'message_counted', `INTEGER NOT NULL DEFAULT 0`);

  ensureColumn('subscription_plans', 'description', `TEXT NOT NULL DEFAULT ''`);
  ensureColumn('subscription_plans', 'currency', `TEXT NOT NULL DEFAULT 'USD'`);
  ensureColumn('subscription_plans', 'billing_interval', `TEXT NOT NULL DEFAULT 'monthly'`);
  ensureColumn('subscription_plans', 'model_entitlements_json', `TEXT NOT NULL DEFAULT '[]'`);
  ensureColumn('subscription_plans', 'active', `INTEGER NOT NULL DEFAULT 1`);
  ensureColumn('subscription_plans', 'sort_order', `INTEGER NOT NULL DEFAULT 10`);
  ensureColumn('subscription_plans', 'admin_configured', `INTEGER NOT NULL DEFAULT 0`);

  // Rebuild subscription_plans if legacy columns were NOT NULL
  const planCols = db.prepare(`PRAGMA table_info('subscription_plans')`).all() as Array<{ name: string; notnull: number }>;
  const hasNotNullPlanCols = planCols.some(
    (c) => ['monthly_price', 'yearly_price', 'message_limit', 'token_limit'].includes(c.name) && c.notnull === 1
  );
  if (hasNotNullPlanCols) {
    db.exec(`
      BEGIN TRANSACTION;
      CREATE TABLE subscription_plans_migrated (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        currency TEXT NOT NULL DEFAULT 'USD',
        billing_interval TEXT NOT NULL DEFAULT 'monthly',
        monthly_price REAL,
        yearly_price REAL,
        message_limit INTEGER,
        token_limit INTEGER,
        model_entitlements_json TEXT NOT NULL DEFAULT '[]',
        features_json TEXT NOT NULL DEFAULT '[]',
        active INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 10,
        admin_configured INTEGER NOT NULL DEFAULT 0
      );
      INSERT INTO subscription_plans_migrated (
        id, name, description, currency, billing_interval,
        monthly_price, yearly_price, message_limit, token_limit,
        model_entitlements_json, features_json, active, sort_order, admin_configured
      )
      SELECT
        id, name, description, currency, billing_interval,
        monthly_price, yearly_price, message_limit, token_limit,
        model_entitlements_json, features_json, active, sort_order, admin_configured
      FROM subscription_plans;
      DROP TABLE subscription_plans;
      ALTER TABLE subscription_plans_migrated RENAME TO subscription_plans;
      COMMIT;
    `);
  }

  // Rebuild usage_logs if legacy tokens_in/tokens_out were NOT NULL
  const usageCols = db.prepare(`PRAGMA table_info('usage_logs')`).all() as Array<{ name: string; notnull: number }>;
  const hasNotNullUsageCols = usageCols.some(
    (c) => ['tokens_in', 'tokens_out'].includes(c.name) && c.notnull === 1
  );
  if (hasNotNullUsageCols) {
    db.exec(`
      BEGIN TRANSACTION;
      CREATE TABLE usage_logs_migrated (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        request_id TEXT,
        model_id TEXT NOT NULL,
        provider TEXT NOT NULL,
        gateway TEXT NOT NULL,
        tokens_in INTEGER,
        tokens_out INTEGER,
        total_tokens INTEGER,
        usage_reported INTEGER NOT NULL DEFAULT 0,
        message_counted INTEGER NOT NULL DEFAULT 0,
        reported_cost REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'success',
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      INSERT INTO usage_logs_migrated (
        id, user_id, request_id, model_id, provider, gateway,
        tokens_in, tokens_out, total_tokens, usage_reported, message_counted,
        reported_cost, status, created_at
      )
      SELECT
        id, user_id, request_id, model_id, provider, gateway,
        tokens_in, tokens_out, total_tokens, usage_reported, message_counted,
        reported_cost, status, created_at
      FROM usage_logs;
      DROP TABLE usage_logs;
      ALTER TABLE usage_logs_migrated RENAME TO usage_logs;
      COMMIT;
    `);
  }

  // Ensure existing free users have 15 free messages allowance (unless customized above 15)
  db.prepare(
    `UPDATE users SET free_messages_allowed = 15 WHERE free_messages_allowed IS NULL OR free_messages_allowed < 15`
  ).run();

  // Scrub any legacy personal phone from preview account
  db.prepare(`UPDATE users SET phone = '' WHERE id = 'usr_vishal_preview' AND phone = '984-9544880'`).run();

  // Unique index for request_id idempotency on usage_logs
  db.exec(
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_usage_logs_user_request ON usage_logs(user_id, request_id) WHERE request_id IS NOT NULL`
  );
}

function seedInitialData() {
  const now = new Date().toISOString();

  // Seed default preview user without personal contact numbers or passwords
  const existingPreviewUser = db
    .prepare('SELECT id FROM users WHERE id = ?')
    .get('usr_vishal_preview');

  if (!existingPreviewUser) {
    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, status, phone_code, phone, country, avatar_url, plan, subscription_status, free_messages_allowed, free_messages_used, token_allowance, tokens_used, referral_code, created_at)
       VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 'free', 15, 0, NULL, 0, ?, ?)`
    ).run(
      'usr_vishal_preview',
      'Vishal Kumar',
      'vishal@aura-ai.app',
      'user',
      'active',
      '+977',
      '',
      'Nepal',
      '',
      'free',
      'AURA-VK2026',
      now
    );

    db.prepare(`INSERT OR IGNORE INTO user_settings (user_id) VALUES (?)`).run('usr_vishal_preview');
  }

  // Upsert / migrate Subscription Plans without inventing unapproved paid prices
  const upsertPlan = db.prepare(`
    INSERT INTO subscription_plans (
      id, name, description, currency, billing_interval,
      monthly_price, yearly_price, message_limit, token_limit,
      model_entitlements_json, features_json, active, sort_order, admin_configured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      features_json = excluded.features_json,
      sort_order = excluded.sort_order
  `);

  // Clean out legacy unconfigured placeholder rows ('basic') if unused
  const basicUsers = db.prepare(`SELECT COUNT(*) as c FROM users WHERE plan = 'basic'`).get() as { c: number };
  if (basicUsers.c === 0) {
    db.prepare(`DELETE FROM subscription_plans WHERE id = 'basic'`).run();
  }

  // Free Plan: strictly 15 lifetime user messages; price 0; token allowance configurable
  db.prepare(`
    INSERT INTO subscription_plans (
      id, name, description, currency, billing_interval,
      monthly_price, yearly_price, message_limit, token_limit,
      model_entitlements_json, features_json, active, sort_order, admin_configured
    ) VALUES (?, ?, ?, 'USD', 'lifetime', 0, 0, 15, NULL, ?, ?, 1, 1, 1)
    ON CONFLICT(id) DO UPDATE SET
      name = 'Free Plan',
      description = excluded.description,
      monthly_price = 0,
      yearly_price = 0,
      message_limit = CASE WHEN subscription_plans.message_limit IS NULL OR subscription_plans.message_limit < 15 THEN 15 ELSE subscription_plans.message_limit END,
      features_json = excluded.features_json,
      sort_order = 1
  `).run(
    'free',
    'Free Plan',
    'Individual starter account with 15 lifetime user messages across all eligible free AI models.',
    JSON.stringify(['gemini-4-hydrogen', 'gemini-3.1-flash-lite']),
    JSON.stringify([
      '15 lifetime free user messages',
      'Basic individual account',
      'Standard cloud-synced chat history',
      'Access to eligible free AI models',
      'Standard account settings',
    ])
  );

  // Starter Plan: Admin-configurable pricing & token allowance (null until approved by admin)
  const existingStarter = db.prepare(`SELECT id FROM subscription_plans WHERE id = 'starter'`).get();
  if (!existingStarter) {
    upsertPlan.run(
      'starter',
      'Starter Plan',
      'Built for individuals needing higher message volume, increased token capacity, and extended history.',
      'USD',
      'monthly',
      null,
      null,
      null,
      null,
      JSON.stringify(['gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'nvidia/nemotron-3.5-super-vl:free', 'google/gemma-4-31b-it:free']),
      JSON.stringify([
        'Higher message allowance',
        'Increased token allowance',
        'Access to additional eligible models',
        'Extended conversation history',
      ]),
      1,
      2,
      0
    );
  }

  // Pro Plan: Reset any previously seeded placeholder prices ($29/$24) if admin hasn't explicitly configured it
  const existingPro = db.prepare(`SELECT id, admin_configured FROM subscription_plans WHERE id = 'pro'`).get() as
    | { id: string; admin_configured: number }
    | undefined;
  if (!existingPro) {
    upsertPlan.run(
      'pro',
      'Pro Plan',
      'Designed for daily creators and developers requiring higher limits, more models, and productivity tools.',
      'USD',
      'monthly',
      null,
      null,
      null,
      null,
      JSON.stringify(['gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'nvidia/nemotron-3.5-super-vl:free', 'google/gemma-4-31b-it:free', 'deepseek/deepseek-chat-v3.1', 'openai/gpt-4o']),
      JSON.stringify([
        'Higher usage limits',
        'More AI model choices',
        'Increased token allowance',
        'Priority access where available',
        'Advanced productivity features',
      ]),
      1,
      3,
      0
    );
  } else if (existingPro.admin_configured === 0) {
    db.prepare(`
      UPDATE subscription_plans
      SET name = 'Pro Plan',
          description = 'Designed for daily creators and developers requiring higher limits, more models, and productivity tools.',
          monthly_price = NULL,
          yearly_price = NULL,
          message_limit = NULL,
          token_limit = NULL,
          sort_order = 3,
          features_json = ?
      WHERE id = 'pro'
    `).run(
      JSON.stringify([
        'Higher usage limits',
        'More AI model choices',
        'Increased token allowance',
        'Priority access where available',
        'Advanced productivity features',
      ])
    );
  }

  // Premium Plan: Admin-configurable highest tier
  const existingPremium = db.prepare(`SELECT id FROM subscription_plans WHERE id = 'premium'`).get();
  if (!existingPremium) {
    upsertPlan.run(
      'premium',
      'Premium Plan',
      'Highest configurable usage allowance, extended model access, and full creative workspace capabilities.',
      'USD',
      'monthly',
      null,
      null,
      null,
      null,
      JSON.stringify(['all_eligible_models']),
      JSON.stringify([
        'Highest configurable usage allowance',
        'Advanced AI tools where available',
        'Extended model access',
        'Larger token allowance',
        'Premium account features',
      ]),
      1,
      4,
      0
    );
  }

  // Seed Providers
  const providersCount = db.prepare('SELECT COUNT(*) as c FROM providers').get() as { c: number };
  if (providersCount.c === 0) {
    const insertProv = db.prepare(
      `INSERT INTO providers (id, name, gateway, logo_path, enabled, priority, base_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insertProv.run('google', 'Google Gemini', 'gemini', '/assets/logos/google-gemini.svg', 1, 1, 'https://generativelanguage.googleapis.com');
    insertProv.run('nvidia', 'NVIDIA (OpenRouter)', 'openrouter', '/assets/aistudio/color_de64a22f.png', 1, 2, 'https://openrouter.ai/api/v1');
    insertProv.run('perplexity', 'Perplexity (OpenRouter)', 'openrouter', '/assets/aistudio/perplexity-ai-icon-black-logo-png_seeklogo-611679_25b0d523.png', 1, 3, 'https://openrouter.ai/api/v1');
    insertProv.run('deepseek', 'DeepSeek', 'openrouter', '/assets/aistudio/deepseek.jpg_44b1ee6d.webp', 0, 4, 'https://openrouter.ai/api/v1');
    insertProv.run('openai', 'OpenAI', 'openrouter', '/assets/logos/openai.svg', 0, 5, 'https://openrouter.ai/api/v1');
    insertProv.run('anthropic', 'Anthropic', 'openrouter', '/assets/logos/anthropic.svg', 0, 6, 'https://openrouter.ai/api/v1');
    insertProv.run('mistral', 'Mistral AI', 'openrouter', '/assets/logos/mistral.svg', 0, 7, 'https://openrouter.ai/api/v1');
    insertProv.run('xai', 'xAI Grok', 'openrouter', '/assets/logos/xai.svg', 0, 8, 'https://openrouter.ai/api/v1');
    insertProv.run('qwen', 'Qwen', 'openrouter', '/assets/aistudio/color__1__2efdece7.png', 0, 9, 'https://openrouter.ai/api/v1');
  } else {
    const syncLogo = db.prepare('UPDATE providers SET logo_path = ? WHERE id = ?');
    syncLogo.run('/assets/aistudio/color_de64a22f.png', 'nvidia');
    syncLogo.run('/assets/aistudio/perplexity-ai-icon-black-logo-png_seeklogo-611679_25b0d523.png', 'perplexity');
    syncLogo.run('/assets/aistudio/deepseek.jpg_44b1ee6d.webp', 'deepseek');
    syncLogo.run('/assets/aistudio/color__1__2efdece7.png', 'qwen');
  }

  // Seed Models
  const modelsCount = db.prepare('SELECT COUNT(*) as c FROM models').get() as { c: number };
  if (modelsCount.c === 0) {
    const insertModel = db.prepare(
      `INSERT INTO models (
        id, provider, provider_key, gateway, display_name, model_id, api_type,
        cost_class, capabilities_json, categories_json, description,
        enabled, premium, priority, max_output_tokens, input_cost, output_cost,
        pricing_verified_at, locked_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    insertModel.run(
      'mdl_gemini_hydrogen',
      'Google',
      'google',
      'gemini',
      'Gemini 4 Hydrogen',
      'gemini-4-hydrogen',
      'chat',
      'free_verified',
      JSON.stringify(['chat', 'vision', 'documents', 'reasoning', 'coding', 'tools']),
      JSON.stringify(['Popular', 'Intelligent', 'Latest', 'Reasoning', 'Coding', 'Fast', 'Vision']),
      'Fast, multimodal general-purpose model powered by server-side Gemini API.',
      1,
      0,
      1,
      8192,
      0,
      0,
      now,
      ''
    );

    insertModel.run(
      'mdl_gemini_flash_lite',
      'Google',
      'google',
      'gemini',
      'Gemini 3.1 Flash Lite',
      'gemini-3.1-flash-lite',
      'chat',
      'free_verified',
      JSON.stringify(['chat', 'fast', 'coding']),
      JSON.stringify(['Popular', 'Fast', 'Coding']),
      'Ultra-low-latency model for quick answers, summaries, and lightweight tasks.',
      1,
      0,
      2,
      8192,
      0,
      0,
      now,
      ''
    );

    insertModel.run(
      'mdl_or_nemotron',
      'NVIDIA',
      'nvidia',
      'openrouter',
      'Nemotron 3.5 Super VL',
      'nvidia/nemotron-3.5-super-vl:free',
      'chat',
      'free_candidate',
      JSON.stringify(['chat', 'vision', 'documents', 'video_input', 'reasoning', 'tools']),
      JSON.stringify(['Popular', 'Intelligent', 'Latest', 'Reasoning', 'Vision']),
      'Multimodal 1M-context model via OpenRouter. Enable by verifying OPENROUTER_API_KEY.',
      0,
      0,
      3,
      8192,
      0,
      0,
      null,
      'Requires OPENROUTER_API_KEY & live free pricing verification'
    );

    insertModel.run(
      'mdl_or_gemma4',
      'Google',
      'google',
      'openrouter',
      'Gemma 4 31B IT',
      'google/gemma-4-31b-it:free',
      'chat',
      'free_candidate',
      JSON.stringify(['chat', 'reasoning']),
      JSON.stringify(['Latest', 'Reasoning']),
      'Open-weight instruction model candidate via OpenRouter; pending live listing verification.',
      0,
      0,
      4,
      8192,
      null,
      null,
      null,
      'Candidate pending live OpenRouter pricing & ID check'
    );

    insertModel.run(
      'mdl_or_decider',
      'Perplexity',
      'perplexity',
      'openrouter',
      'PPLX Decider V1.3',
      'perplexity/pplx-decider-v1.3:free',
      'decisions',
      'free_candidate',
      JSON.stringify(['classification', 'routing', 'moderation', 'rubric_scoring', 'extraction']),
      JSON.stringify(['Reasoning']),
      'Specialized Decisions/Extractions API adapter for internal task routing & classification.',
      0,
      0,
      5,
      1024,
      0,
      0,
      null,
      'Internal router model; requires OPENROUTER_API_KEY'
    );

    insertModel.run(
      'mdl_or_deepseek_v31',
      'DeepSeek',
      'deepseek',
      'openrouter',
      'DeepSeek Chat V3.1',
      'deepseek/deepseek-chat-v3.1',
      'chat',
      'paid',
      JSON.stringify(['chat', 'coding', 'reasoning', 'tools']),
      JSON.stringify(['Popular', 'Intelligent', 'Reasoning', 'Coding']),
      'High-capability coding & reasoning model (paid OpenRouter endpoint).',
      0,
      1,
      6,
      8192,
      null,
      null,
      null,
      'Paid model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_gemini_neon',
      'Google',
      'google',
      'gemini',
      'Gemini 4 Neon',
      'gemini-4-neon',
      'chat',
      'paid',
      JSON.stringify(['chat', 'vision', 'reasoning', 'coding']),
      JSON.stringify(['Intelligent', 'Latest', 'Reasoning', 'Coding']),
      'Complex reasoning, STEM, and software architecture model (requires paid billing tier).',
      0,
      1,
      7,
      16384,
      null,
      null,
      null,
      'Paid tier model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_openai_gpt',
      'OpenAI',
      'openai',
      'openrouter',
      'GPT-4o / Frontier',
      'openai/gpt-4o',
      'chat',
      'paid',
      JSON.stringify(['chat', 'vision', 'coding']),
      JSON.stringify(['Popular', 'Intelligent', 'Vision']),
      'OpenAI multimodal flagship (requires paid OpenRouter or OpenAI key).',
      0,
      1,
      8,
      8192,
      null,
      null,
      null,
      'Paid model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_anthropic_sonnet',
      'Anthropic',
      'anthropic',
      'openrouter',
      'Claude Sonnet',
      'anthropic/claude-3.5-sonnet',
      'chat',
      'paid',
      JSON.stringify(['chat', 'coding', 'writing']),
      JSON.stringify(['Popular', 'Intelligent', 'Coding']),
      'Anthropic writing & engineering model (requires paid API access).',
      0,
      1,
      9,
      8192,
      null,
      null,
      null,
      'Paid model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_mistral_medium',
      'Mistral AI',
      'mistral',
      'openrouter',
      'Mistral Medium',
      'mistralai/mistral-medium',
      'chat',
      'paid',
      JSON.stringify(['chat', 'multilingual']),
      JSON.stringify(['Popular', 'Fast']),
      'European multilingual flagship model (requires paid API access).',
      0,
      1,
      10,
      8192,
      null,
      null,
      null,
      'Paid model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_xai_grok',
      'xAI',
      'xai',
      'openrouter',
      'Grok Reasoning',
      'x-ai/grok-3',
      'chat',
      'paid',
      JSON.stringify(['chat', 'reasoning']),
      JSON.stringify(['Popular', 'Reasoning']),
      'xAI general reasoning model (requires paid API access).',
      0,
      1,
      11,
      8192,
      null,
      null,
      null,
      'Paid model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_qwen_flagship',
      'Qwen',
      'qwen',
      'openrouter',
      'Qwen Max',
      'qwen/qwen-max',
      'chat',
      'paid',
      JSON.stringify(['chat', 'coding', 'multilingual']),
      JSON.stringify(['Coding', 'Latest']),
      'Multilingual and technical coding model (requires paid API access).',
      0,
      1,
      12,
      8192,
      null,
      null,
      null,
      'Paid model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_img_nano_banana',
      'Google',
      'google',
      'gemini',
      'Nano Banana 2.1',
      'gemini-nano-banana-2.1',
      'image',
      'paid',
      JSON.stringify(['image_generation', 'image_editing']),
      JSON.stringify(['Popular', 'Image Generation', 'Latest']),
      'High-resolution Gemini image generation & editing (requires paid billing tier).',
      0,
      1,
      13,
      4096,
      null,
      null,
      null,
      'Paid image model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_img_flash_lite',
      'Google',
      'google',
      'gemini',
      'Gemini Flash Image',
      'gemini-3.1-flash-lite-image',
      'image',
      'paid',
      JSON.stringify(['image_generation', 'image_editing']),
      JSON.stringify(['Fast', 'Image Generation']),
      'Fast image creation and photo editing (requires paid billing tier).',
      0,
      1,
      14,
      4096,
      null,
      null,
      null,
      'Paid image model — locked while ZERO_COST_MODE=true'
    );

    insertModel.run(
      'mdl_vid_veo',
      'Google',
      'google',
      'gemini',
      'Veo / Omni Flash',
      'gemini-omni-1.2-flash',
      'video',
      'paid',
      JSON.stringify(['video_generation', 'audio']),
      JSON.stringify(['Popular', 'Video Generation', 'Latest']),
      'Cinematic video generation with synchronized audio (paid feature).',
      0,
      1,
      15,
      4096,
      null,
      null,
      null,
      'Paid video model — locked while ZERO_COST_MODE=true'
    );
  }

  db.prepare(`INSERT OR IGNORE INTO app_config (key, value) VALUES (?, ?)`).run('zero_cost_mode', 'true');
  db.prepare(`INSERT OR IGNORE INTO app_config (key, value) VALUES (?, ?)`).run('allow_paid_calls', 'false');
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}
