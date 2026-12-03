const buildBookingFilters = (query) => {
    const {
        travel_date,
        booking_status,
        payment_status,
        search
    } = query;
    let whereClause = " WHERE 1=1";
    const params = [];
    
    if (travel_date) {
        whereClause += " AND b.travel_date = ?";
        params.push(travel_date);
    }

    if (booking_status) {
    
        whereClause += " AND b.booking_status = ?";
        params.push(booking_status);
    }

    if (payment_status) {
        whereClause += " AND b.payment_status = ?";
        params.push(payment_status);
    }

    if (search && search.trim()) {
        const term = `%${search.trim()}%`;

        whereClause += `
            AND (
                b.full_name LIKE ?
                OR b.booking_code LIKE ?
                OR b.phone LIKE ?
                OR b.email LIKE ?
                OR b.city LIKE ?
            )
        `;

        params.push(term, term, term, term, term);
    }

    return { whereClause, params };
};
export default buildBookingFilters