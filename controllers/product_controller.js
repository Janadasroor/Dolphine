const db =require("../config/mysql_config");


exports.createProduct = async (req, res) => {
    try {
        const { title, description, price, mediaIds } = req.body;

        // Insert product
        const [productResult] = await db.execute(
            'INSERT INTO product (title, description, price) VALUES (?, ?, ?)',
            [title, description, price]
        );
        const productId = productResult.insertId;

        // Link media
        if (mediaIds && mediaIds.length) {
            const values = mediaIds.map(id => [productId, id]);
            await db.query('INSERT INTO product_media (product_id, media_id) VALUES ?', [values]);
        }

        res.json({ message: 'Product created', productId });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error creating product');
    }
};

exports.getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page || '1', 10);
        const limit = parseInt(req.query.limit || '10', 10);
        const offset = (page - 1) * limit;

        const sql = `
            SELECT 
            p.id,
            p.title,
            p.description,
            p.price,
            p.created_at,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'id', m.id,
                    'file_name', m.file_name,
                    'file_path', m.file_path,
                    'file_type', m.file_type
                )
            ) AS media
        FROM product p
        LEFT JOIN product_media pm ON p.id = pm.product_id
        LEFT JOIN media m ON pm.media_id = m.id
        GROUP BY p.id
        ORDER BY p.created_at DESC
        LIMIT ${limit} OFFSET ${offset};

        `;

        const [rows] = await db.execute(sql);

        const results = rows.map(row => ({
        ...row,
        media: row.media || []
    }));


        res.json({ page, limit, results });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error fetching products');
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const { id, title, description, price, mediaIds } = req.body;
        console.log(req.body);
        // Update product info
        await db.execute(
            'UPDATE product SET title = ?, description = ?, price = ? WHERE id = ?',
            [title, description, price, id]
        );

        // Update media links if provided
        if (mediaIds) {
            // Delete old links
            await db.execute('DELETE FROM product_media WHERE product_id = ?', [id]);
            // Insert new links
            const values = mediaIds.map(mid => [id, mid]);
            if (values.length) {
                await db.query('INSERT INTO product_media (product_id, media_id) VALUES ?', [values]);
            }
        }

        res.json({ message: 'Product updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error updating product');
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // Delete media links first
        await db.execute('DELETE FROM product_media WHERE product_id = ?', [id]);

        // Delete product
        await db.execute('DELETE FROM product WHERE id = ?', [id]);

        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error deleting product');
    }
};
