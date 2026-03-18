use sqlx::{sqlite::{SqlitePoolOptions, SqliteConnectOptions}, Pool, Sqlite};
use std::path::PathBuf;
use std::str::FromStr;

pub struct Database {
    pool: Pool<Sqlite>,
}

impl Database {
    pub async fn new() -> anyhow::Result<Self> {
        // 获取应用数据目录
        let app_dir = Self::get_app_dir()?;
        std::fs::create_dir_all(&app_dir)?;

        // 使用文件数据库确保数据持久化
        let db_path = app_dir.join("data.db");
        let db_path_str = db_path.to_str().ok_or_else(|| anyhow::anyhow!("Invalid database path"))?;

        // 添加日志以便调试
        eprintln!("[DB] Database path: {}", db_path_str);

        // 构建正确的 SQLite URL 格式: sqlite:///absolute/path
        let database_url = format!("sqlite:///{}" , db_path_str);
        eprintln!("[DB] Database URL: {}", database_url);

        // 使用 SqliteConnectOptions 来允许创建数据库文件
        // 直接使用文件路径字符串创建
        let db_path_string = db_path.to_string_lossy().to_string();
        let options = SqliteConnectOptions::from_str(&db_path_string)?
            .create_if_missing(true);

        let pool = SqlitePoolOptions::new()
            .max_connections(5)
            .connect_with(options)
            .await?;

        Ok(Self { pool })
    }

    fn get_app_dir() -> anyhow::Result<PathBuf> {
        // 使用用户数据目录
        let home = dirs::home_dir().ok_or_else(|| anyhow::anyhow!("无法获取主目录"))?;
        let app_dir = home.join(".xhs-creator");

        // 确保目录存在
        std::fs::create_dir_all(&app_dir)?;

        Ok(app_dir)
    }

    pub async fn init(&self) -> anyhow::Result<()> {
        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS user_config (
                id INTEGER PRIMARY KEY,
                ai_provider TEXT DEFAULT 'qwen',
                ai_api_key TEXT,
                image_provider TEXT DEFAULT 'wanxiang',
                image_api_key TEXT,
                industry TEXT,
                sub_categories TEXT,
                proxy_enabled BOOLEAN DEFAULT 0,
                proxies TEXT,
                xhs_cookie TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            "#
        )
        .execute(&self.pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS note_templates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_url TEXT NOT NULL,
                source_title TEXT,
                source_author TEXT,
                source_author_id TEXT,
                likes INTEGER DEFAULT 0,
                collects INTEGER DEFAULT 0,
                comments INTEGER DEFAULT 0,
                content_analysis TEXT,
                title_formula TEXT,
                content_structure TEXT,
                hook_points TEXT,
                visual_style TEXT,
                generated_template TEXT,
                raw_content TEXT,
                images TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            "#
        )
        .execute(&self.pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS hot_searches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                keyword TEXT NOT NULL,
                rank INTEGER,
                heat_score INTEGER,
                category TEXT,
                captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            "#
        )
        .execute(&self.pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS generated_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                template_id INTEGER,
                hot_search_id INTEGER,
                title TEXT NOT NULL,
                content TEXT,
                tags TEXT,
                images TEXT,
                status TEXT DEFAULT 'draft',
                xhs_note_id TEXT,
                scheduled_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                published_at TIMESTAMP,
                FOREIGN KEY (template_id) REFERENCES note_templates(id)
            )
            "#
        )
        .execute(&self.pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS review_analysis (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_url TEXT NOT NULL,
                source_type TEXT DEFAULT 'note',
                total_reviews INTEGER DEFAULT 0,
                negative_reviews INTEGER DEFAULT 0,
                pain_points TEXT,
                selling_points TEXT,
                generated_note TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            "#
        )
        .execute(&self.pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS publish_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                note_id INTEGER,
                platform TEXT DEFAULT 'xiaohongshu',
                status TEXT,
                error_message TEXT,
                published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            "#
        )
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    pub fn pool(&self) -> &Pool<Sqlite> {
        &self.pool
    }

    // ========== Note Template Methods ==========

    pub async fn save_note_template(
        &self,
        source_url: &str,
        source_title: &str,
        source_author: &str,
        likes: i32,
        collects: i32,
        comments: i32,
        title_formula: &str,
        content_structure: &str,
        hook_points: &[String],
        visual_style: &str,
        raw_content: &str,
    ) -> anyhow::Result<i64> {
        let hook_points_json = serde_json::to_string(hook_points)?;

        let result = sqlx::query(
            r#"
            INSERT INTO note_templates (
                source_url, source_title, source_author, likes, collects, comments,
                title_formula, content_structure, hook_points, visual_style, raw_content
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)
            "#
        )
        .bind(source_url)
        .bind(source_title)
        .bind(source_author)
        .bind(likes)
        .bind(collects)
        .bind(comments)
        .bind(title_formula)
        .bind(content_structure)
        .bind(hook_points_json)
        .bind(visual_style)
        .bind(raw_content)
        .execute(&self.pool)
        .await?;

        Ok(result.last_insert_rowid())
    }

    pub async fn get_note_templates(&self) -> anyhow::Result<Vec<NoteTemplate>> {
        let templates = sqlx::query_as::<_, NoteTemplate>(
            r#"
            SELECT id, source_url, source_title, source_author, likes, collects, comments,
                   title_formula, content_structure, hook_points, visual_style, created_at
            FROM note_templates
            ORDER BY created_at DESC
            "#
        )
        .fetch_all(&self.pool)
        .await?;

        Ok(templates)
    }

    // ========== Hot Search Methods ==========

    pub async fn save_hot_searches(
        &self,
        keywords: &[(i32, String, i32)],
    ) -> anyhow::Result<()> {
        // Clear old hot searches
        sqlx::query("DELETE FROM hot_searches")
            .execute(&self.pool)
            .await?;

        // Insert new ones
        for (rank, keyword, heat) in keywords {
            sqlx::query(
                r#"
                INSERT INTO hot_searches (keyword, rank, heat_score, category)
                VALUES (?1, ?2, ?3, ?4)
                "#
            )
            .bind(keyword)
            .bind(rank)
            .bind(heat)
            .bind("")
            .execute(&self.pool)
            .await?;
        }

        Ok(())
    }

    pub async fn get_hot_searches(&self) -> anyhow::Result<Vec<HotSearch>> {
        let searches = sqlx::query_as::<_, HotSearch>(
            r#"
            SELECT id, keyword, rank, heat_score, category, captured_at
            FROM hot_searches
            ORDER BY rank ASC
            "#
        )
        .fetch_all(&self.pool)
        .await?;

        Ok(searches)
    }

    // ========== Generated Note Methods ==========

    pub async fn save_generated_note(
        &self,
        template_id: Option<i64>,
        title: &str,
        content: &str,
        tags: &[String],
    ) -> anyhow::Result<i64> {
        let tags_json = serde_json::to_string(tags)?;

        let result = sqlx::query(
            r#"
            INSERT INTO generated_notes (template_id, title, content, tags, status)
            VALUES (?1, ?2, ?3, ?4, 'draft')
            "#
        )
        .bind(template_id)
        .bind(title)
        .bind(content)
        .bind(tags_json)
        .execute(&self.pool)
        .await?;

        Ok(result.last_insert_rowid())
    }

    pub async fn get_generated_notes(&self) -> anyhow::Result<Vec<GeneratedNote>> {
        let notes = sqlx::query_as::<_, GeneratedNote>(
            r#"
            SELECT id, template_id, title, content, tags, status, created_at
            FROM generated_notes
            ORDER BY created_at DESC
            "#
        )
        .fetch_all(&self.pool)
        .await?;

        Ok(notes)
    }

    pub async fn update_note_status(
        &self,
        note_id: i64,
        status: &str,
        xhs_note_id: Option<&str>,
    ) -> anyhow::Result<()> {
        sqlx::query(
            r#"
            UPDATE generated_notes
            SET status = ?1, xhs_note_id = ?2
            WHERE id = ?3
            "#
        )
        .bind(status)
        .bind(xhs_note_id)
        .bind(note_id)
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    // ========== Review Analysis Methods ==========

    pub async fn save_review_analysis(
        &self,
        source_url: &str,
        total_reviews: i32,
        negative_reviews: i32,
        pain_points: &str,
        selling_points: &str,
        generated_note: &str,
    ) -> anyhow::Result<i64> {
        let result = sqlx::query(
            r#"
            INSERT INTO review_analysis (
                source_url, total_reviews, negative_reviews,
                pain_points, selling_points, generated_note
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
            "#
        )
        .bind(source_url)
        .bind(total_reviews)
        .bind(negative_reviews)
        .bind(pain_points)
        .bind(selling_points)
        .bind(generated_note)
        .execute(&self.pool)
        .await?;

        Ok(result.last_insert_rowid())
    }

    // ========== User Config Methods ==========

    pub async fn save_user_config(
        &self,
        ai_provider: &str,
        ai_api_key: &str,
        xhs_cookie: &str,
    ) -> anyhow::Result<()> {
        sqlx::query(
            r#"
            INSERT INTO user_config (id, ai_provider, ai_api_key, xhs_cookie)
            VALUES (1, ?1, ?2, ?3)
            ON CONFLICT(id) DO UPDATE SET
                ai_provider = excluded.ai_provider,
                ai_api_key = excluded.ai_api_key,
                xhs_cookie = excluded.xhs_cookie,
                updated_at = CURRENT_TIMESTAMP
            "#
        )
        .bind(ai_provider)
        .bind(ai_api_key)
        .bind(xhs_cookie)
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    pub async fn get_user_config(&self) -> anyhow::Result<Option<UserConfig>> {
        let config = sqlx::query_as::<_, UserConfig>(
            r#"
            SELECT ai_provider, ai_api_key, xhs_cookie
            FROM user_config
            WHERE id = 1
            "#
        )
        .fetch_optional(&self.pool)
        .await?;

        Ok(config)
    }
}

// ========== Data Models ==========

#[derive(Debug, sqlx::FromRow)]
pub struct NoteTemplate {
    pub id: i64,
    pub source_url: String,
    pub source_title: String,
    pub source_author: String,
    pub likes: i32,
    pub collects: i32,
    pub comments: i32,
    pub title_formula: String,
    pub content_structure: String,
    pub hook_points: String,
    pub visual_style: String,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
pub struct HotSearch {
    pub id: i64,
    pub keyword: String,
    pub rank: i32,
    pub heat_score: i32,
    pub category: String,
    pub captured_at: String,
}

#[derive(Debug, sqlx::FromRow)]
pub struct GeneratedNote {
    pub id: i64,
    pub template_id: Option<i64>,
    pub title: String,
    pub content: String,
    pub tags: String,
    pub status: String,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
pub struct UserConfig {
    pub ai_provider: String,
    pub ai_api_key: String,
    pub xhs_cookie: String,
}
