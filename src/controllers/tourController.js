
import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';
import pool from '../config/db.js';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

const parseJsonField = (val) => {
  if (!val) return [];
  if (typeof val === 'object') return val;

  try {
    return JSON.parse(val);
  } catch {
    return [];
  }
};

// GET ALL TOURS
const getTours = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      destination,
      category,
      minPrice,
      maxPrice,
      duration,
      tourType,
      departureDate,
      search,
      featured,
      upcoming,
      sort
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const offset = (pageNum - 1) * limitNum;

    const conditions = ['t.is_active = 1'];
    const params = [];

    if (featured === 'true' || featured === '1') {
      conditions.push('t.is_featured = 1');
    }

    if (upcoming === 'true' || upcoming === '1') {
      conditions.push('t.departure_date >= CURDATE()');
    }

    if (destination) {
      conditions.push('d.slug = ?');
      params.push(destination);
    }

    if (category) {
      conditions.push('c.slug = ?');
      params.push(category);
    }

    if (minPrice) {
      conditions.push('t.price >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      conditions.push('t.price <= ?');
      params.push(Number(maxPrice));
    }

    if (duration) {
      conditions.push('t.duration LIKE ?');
      params.push(`%${duration}%`);
    }

    if (tourType) {
      conditions.push('t.tour_type = ?');
      params.push(tourType);
    }

    if (departureDate) {
      conditions.push('t.departure_date >= ?');
      params.push(departureDate);
    }

    if (search) {
      conditions.push(
        '(t.title LIKE ? OR t.description LIKE ? OR d.name LIKE ?)'
      );
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    let orderBy = 't.created_at DESC';

    if (sort === 'price_asc') orderBy = 't.price ASC';
    if (sort === 'price_desc') orderBy = 't.price DESC';
    if (sort === 'popular') {
      orderBy = 't.is_featured DESC, t.created_at DESC';
    }
    if (sort === 'latest') orderBy = 't.created_at DESC';

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM tours t
      LEFT JOIN destinations d ON t.destination_id = d.id
      LEFT JOIN tour_categories c ON t.category_id = c.id
      ${whereClause}
    `;

    const [countResult] = await pool.query(countQuery, params);
    const totalItems = countResult?.[0]?.total || 0;

    const dataQuery = `
      SELECT
        t.id, t.title, t.slug, t.price, t.discount_price,
        t.duration, t.tour_type, t.available_seats,
        t.departure_date, t.return_date, t.featured_image,
        t.is_featured,
        d.name AS destination_name,
        d.slug AS destination_slug,
        c.name AS category_name,
        c.slug AS category_slug
      FROM tours t
      LEFT JOIN destinations d ON t.destination_id = d.id
      LEFT JOIN tour_categories c ON t.category_id = c.id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const [tours] = await pool.query(
      dataQuery,
      [...params, limitNum, offset]
    );

    return ApiResponse.success(
      res,
      200,
      'Tour packages retrieved successfully',
      tours || [],
      {
        currentPage: pageNum,
        totalPages: Math.ceil(totalItems / limitNum) || 1,
        totalItems,
        limit: limitNum
      }
    );
  } catch (error) {
    next(error);
  }
};

// GET TOUR BY SLUG
const getTourBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const [rows] = await pool.query(
      `SELECT
         t.*,
         d.name AS destination_name,
         d.country AS destination_country,
         c.name AS category_name
       FROM tours t
       LEFT JOIN destinations d ON t.destination_id = d.id
       LEFT JOIN tour_categories c ON t.category_id = c.id
       WHERE t.slug = ? AND t.is_active = 1`,
      [slug]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError('Tour package not found', 404));
    }

    const tour = rows[0];

    tour.highlights = parseJsonField(tour.highlights);
    tour.included = parseJsonField(tour.included);
    tour.excluded = parseJsonField(tour.excluded);
    tour.faqs = parseJsonField(tour.faqs);
    tour.gallery_images = parseJsonField(tour.gallery_images);

    const [itineraries] = await pool.query(
      `SELECT day_number, title, description, activities
       FROM tour_itineraries
       WHERE tour_id = ?
       ORDER BY day_number ASC`,
      [tour.id]
    );

    tour.itinerary = (itineraries || []).map((day) => ({
      ...day,
      activities: parseJsonField(day.activities)
    }));

    const [reviews] = await pool.query(
      `SELECT id, customer_name, rating, review_text, created_at
       FROM reviews
       WHERE tour_id = ? AND status = 'approved'
       ORDER BY created_at DESC`,
      [tour.id]
    );

    tour.reviews = reviews || [];

    return ApiResponse.success(
      res,
      200,
      'Tour details retrieved successfully',
      tour
    );
  } catch (error) {
    next(error);
  }
};

// CREATE TOUR
const createTour = async (req, res, next) => {
  let connection;

  try {
    const {
      title,
      categoryId,
      destinationId,
      price,
      discountPrice,
      duration,
      tourType,
      availableSeats,
      departureDate,
      returnDate,
      pickupLocation,
      hotelInfo,
      transportInfo,
      meals,
      description,
      highlights,
      included,
      excluded,
      faqs,
      featuredImage,
      galleryImages,
      isFeatured,
      itinerary
    } = req.body || {};

    if (
      !title ||
      price === undefined ||
      price === null ||
      !departureDate ||
      !returnDate ||
      !description
    ) {
      return next(
        new AppError(
          'Title, price, dates, and description are required.',
          400
        )
      );
    }

    const slug = req.body.slug
      ? slugify(req.body.slug)
      : slugify(title);

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [tourResult] = await connection.query(
      `INSERT INTO tours (
        title, slug, category_id, destination_id, price,
        discount_price, duration, tour_type, available_seats,
        departure_date, return_date, pickup_location,
        hotel_info, transport_info, meals, description,
        highlights, included, excluded, faqs,
        featured_image, gallery_images, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        slug,
        categoryId || null,
        destinationId || null,
        price,
        discountPrice || null,
        duration || '5 Days',
        tourType || 'Group',
        availableSeats !== undefined ? availableSeats : 20,
        departureDate,
        returnDate,
        pickupLocation || '',
        hotelInfo || '',
        transportInfo || '',
        meals || '',
        description,
        JSON.stringify(highlights || []),
        JSON.stringify(included || []),
        JSON.stringify(excluded || []),
        JSON.stringify(faqs || []),
        featuredImage || '',
        JSON.stringify(galleryImages || []),
        isFeatured ? 1 : 0
      ]
    );

    const newTourId = tourResult.insertId;

    if (Array.isArray(itinerary) && itinerary.length > 0) {
      for (const day of itinerary) {
        await connection.query(
          `INSERT INTO tour_itineraries (
            tour_id, day_number, title, description, activities
          ) VALUES (?, ?, ?, ?, ?)`,
          [
            newTourId,
            day.dayNumber || day.day_number || 1,
            day.title || `Day ${day.dayNumber || day.day_number || 1}`,
            day.description || '',
            JSON.stringify(day.activities || [])
          ]
        );
      }
    }

    await connection.commit();

    return ApiResponse.success(
      res,
      201,
      'Tour package created successfully',
      {
        id: newTourId,
        title,
        slug
      }
    );
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    if (error.code === 'ER_DUP_ENTRY') {
      return next(
        new AppError(
          'A tour package with this slug or title already exists.',
          400
        )
      );
    }

    next(error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// UPDATE TOUR
const updateTour = async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const columnMap = {
      title: 'title',
      slug: 'slug',
      categoryId: 'category_id',
      category_id: 'category_id',
      destinationId: 'destination_id',
      destination_id: 'destination_id',
      price: 'price',
      discountPrice: 'discount_price',
      discount_price: 'discount_price',
      duration: 'duration',
      tourType: 'tour_type',
      tour_type: 'tour_type',
      availableSeats: 'available_seats',
      available_seats: 'available_seats',
      departureDate: 'departure_date',
      departure_date: 'departure_date',
      returnDate: 'return_date',
      return_date: 'return_date',
      pickupLocation: 'pickup_location',
      pickup_location: 'pickup_location',
      hotelInfo: 'hotel_info',
      hotel_info: 'hotel_info',
      transportInfo: 'transport_info',
      transport_info: 'transport_info',
      meals: 'meals',
      description: 'description',
      featuredImage: 'featured_image',
      featured_image: 'featured_image',
      isFeatured: 'is_featured',
      is_featured: 'is_featured',
      isActive: 'is_active',
      is_active: 'is_active'
    };

    const updateFields = [];
    const params = [];

    for (const [key, val] of Object.entries(body)) {
      if (columnMap[key]) {
        updateFields.push(`${columnMap[key]} = ?`);
        params.push(val);
      } else if (
        [
          'highlights',
          'included',
          'excluded',
          'faqs',
          'galleryImages',
          'gallery_images'
        ].includes(key)
      ) {
        const col =
          key === 'galleryImages' ? 'gallery_images' : key;

        updateFields.push(`${col} = ?`);
        params.push(JSON.stringify(val));
      }
    }

    if (updateFields.length === 0) {
      return next(
        new AppError('No valid fields provided for update', 400)
      );
    }

    params.push(id);

    const [result] = await pool.query(
      `UPDATE tours SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return next(new AppError('Tour package not found', 404));
    }

    return ApiResponse.success(
      res,
      200,
      'Tour package updated successfully'
    );
  } catch (error) {
    next(error);
  }
};

// DELETE TOUR (SOFT DELETE)
const deleteTour = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'UPDATE tours SET is_active = 0 WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return next(new AppError('Tour package not found', 404));
    }

    return ApiResponse.success(
      res,
      200,
      'Tour package deactivated successfully'
    );
  } catch (error) {
    next(error);
  }
};

export {
  getTours,
  getTourBySlug,
  createTour,
  updateTour,
  deleteTour
};
