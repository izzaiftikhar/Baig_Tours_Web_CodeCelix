
import pool from '../config/db.js';
import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/-+/g, '-');
};

const normalizeTags = (tags) => {
  if (!tags) return [];

  if (Array.isArray(tags)) {
    return tags.map(tag => String(tag).trim()).filter(Boolean);
  }

  if (typeof tags === 'string') {
    try {
      const parsed = JSON.parse(tags);
      if (Array.isArray(parsed)) {
        return parsed.map(tag => String(tag).trim()).filter(Boolean);
      }
    } catch {
      return tags.split(',').map(tag => tag.trim()).filter(Boolean);
    }
  }

  throw new AppError('Tags must be an array or comma-separated string.', 400);
};

// Accept either a numeric ID or a blog slug.
const findBlog = async (identifier) => {
  const isNumericId = /^\d+$/.test(String(identifier));

  const [blogs] = await pool.query(
    isNumericId
      ? 'SELECT * FROM blogs WHERE id = ?'
      : 'SELECT * FROM blogs WHERE slug = ?',
    [identifier]
  );

  return blogs[0] || null;
};

const getBlogs = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const conditions = [];
    const values = [];

    if (!req.admin) conditions.push('is_published = 1');

    if (req.query.search) {
      conditions.push('(title LIKE ? OR content LIKE ?)');
      values.push(`%${req.query.search}%`, `%${req.query.search}%`);
    }

    if (req.query.category) {
      conditions.push('category = ?');
      values.push(req.query.category);
    }

    const sortOptions = {
      oldest: 'created_at ASC',
      views: 'views_count DESC',
      title: 'title ASC'
    };

    const orderBy = sortOptions[req.query.sort] || 'created_at DESC';
    const where = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM blogs ${where}`,
      values
    );

    const [blogs] = await pool.query(
      `SELECT * FROM blogs ${where}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    const total = countRows[0].total;

    return ApiResponse.success(
      res, 200, 'Blogs retrieved successfully.', blogs,
      {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    );
  } catch (error) {
    next(error);
  }
};

const getBlogById = async (req, res, next) => {
  try {
    const blog = await findBlog(req.params.id);

    if (!blog || (!req.admin && !blog.is_published)) {
      throw new AppError('Blog not found.', 404);
    }

    return ApiResponse.success(
      res, 200, 'Blog retrieved successfully.', blog
    );
  } catch (error) {
    next(error);
  }
};

const createBlog = async (req, res, next) => {
  try {
    const {
      title, slug, author_name, featured_image, content,
      category, tags, meta_title, meta_description, is_published
    } = req.body;

    if (!title?.trim() || !content?.trim()) {
      throw new AppError('Blog title and content are required.', 400);
    }

    if (
      is_published !== undefined &&
      typeof is_published !== 'boolean' &&
      is_published !== 0 &&
      is_published !== 1
    ) {
      throw new AppError('is_published must be a boolean.', 400);
    }

    const blogSlug = slugify(slug || title);

    if (!blogSlug) {
      throw new AppError('A valid blog slug is required.', 400);
    }

    const [result] = await pool.query(
      `INSERT INTO blogs
       (title, slug, author_name, featured_image, content, category,
        tags, meta_title, meta_description, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        blogSlug,
        author_name || req.admin?.name || 'Baig Tours',
        featured_image || null,
        content,
        category || null,
        JSON.stringify(normalizeTags(tags)),
        meta_title || null,
        meta_description || null,
        is_published === undefined ? 0 : Number(is_published)
      ]
    );

    const [blogs] = await pool.query(
      'SELECT * FROM blogs WHERE id = ?',
      [result.insertId]
    );

    return ApiResponse.success(
      res, 201, 'Blog created successfully.', blogs[0]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(new AppError('A blog with this slug already exists.', 409));
    }
    next(error);
  }
};

const updateBlog = async (req, res, next) => {
  try {
    const existing = await findBlog(req.params.id);

    if (!existing) {
      throw new AppError('Blog not found.', 404);
    }

    const fields = {
      title: req.body.title,
      slug: req.body.slug,
      author_name: req.body.author_name,
      featured_image: req.body.featured_image,
      content: req.body.content,
      category: req.body.category,
      tags: req.body.tags === undefined
        ? undefined
        : JSON.stringify(normalizeTags(req.body.tags)),
      meta_title: req.body.meta_title,
      meta_description: req.body.meta_description,
      is_published: req.body.is_published
    };

    if (fields.title !== undefined) {
      if (typeof fields.title !== 'string' || !fields.title.trim()) {
        throw new AppError('Blog title cannot be empty.', 400);
      }
      fields.title = fields.title.trim();
    }

    if (fields.content !== undefined) {
      if (typeof fields.content !== 'string' || !fields.content.trim()) {
        throw new AppError('Blog content cannot be empty.', 400);
      }
    }

    if (fields.is_published !== undefined) {
      if (
        typeof fields.is_published !== 'boolean' &&
        fields.is_published !== 0 &&
        fields.is_published !== 1
      ) {
        throw new AppError('is_published must be a boolean.', 400);
      }
      fields.is_published = Number(fields.is_published);
    }

    if (fields.title !== undefined && fields.slug === undefined) {
      fields.slug = slugify(fields.title);
    } else if (fields.slug !== undefined) {
      fields.slug = slugify(fields.slug);
    }

    if (fields.slug !== undefined && !fields.slug) {
      throw new AppError('A valid blog slug is required.', 400);
    }

    const updates = [];
    const values = [];

    for (const [column, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updates.push(`${column} = ?`);
        values.push(value);
      }
    }

    if (!updates.length) {
      throw new AppError('No fields provided for update.', 400);
    }

    values.push(existing.id);

    await pool.query(
      `UPDATE blogs SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const [updated] = await pool.query(
      'SELECT * FROM blogs WHERE id = ?',
      [existing.id]
    );

    return ApiResponse.success(
      res, 200, 'Blog updated successfully.', updated[0]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(new AppError('A blog with this slug already exists.', 409));
    }
    next(error);
  }
};

const deleteBlog = async (req, res, next) => {
  try {
    const existing = await findBlog(req.params.id);

    if (!existing) {
      throw new AppError('Blog not found.', 404);
    }

    await pool.query(
      'DELETE FROM blogs WHERE id = ?',
      [existing.id]
    );

    return ApiResponse.success(
      res, 200, 'Blog deleted successfully.', null
    );
  } catch (error) {
    next(error);
  }
};

const getBlogCategories = async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      `SELECT DISTINCT category
       FROM blogs
       WHERE category IS NOT NULL
       AND TRIM(category) <> ''
       ${req.admin ? '' : 'AND is_published = 1'}
       ORDER BY category ASC`
    );

    return ApiResponse.success(
      res, 200, 'Blog categories retrieved successfully.',
      categories.map(row => row.category)
    );
  } catch (error) {
    next(error);
  }
};

const getBlogTags = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT tags FROM blogs
       WHERE tags IS NOT NULL
       ${req.admin ? '' : 'AND is_published = 1'}`
    );

    const tagSet = new Set();

    rows.forEach(row => {
      let tags = row.tags;

      if (typeof tags === 'string') {
        try {
          tags = JSON.parse(tags);
        } catch {
          tags = [];
        }
      }

      if (Array.isArray(tags)) {
        tags.forEach(tag => tagSet.add(String(tag)));
      }
    });

    return ApiResponse.success(
      res, 200, 'Blog tags retrieved successfully.',
      [...tagSet].sort()
    );
  } catch (error) {
    next(error);
  }
};

export {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogCategories,
  getBlogTags
};
