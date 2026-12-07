import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Author from './models/Author.js';
import Book from './models/Book.js';
import {requireAuth,requireRole,unauthorized} from './middleware/auth.js';

if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32){console.error('JWT_SECRET must contain at least 32 characters');process.exit(1);}

const app=express();

const bad=(res,error)=>res.status(400).json({error});

const missing=res=>res.status(404).json({error:'Not found'});

const validId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/i.test(id);

function validateId(req,res,next){if(!validId(req.params.id))return bad(res,'Invalid id');next();}

function logger(req,res,next){const start=Date.now();res.on('finish',()=>console.log(req.method,req.originalUrl,res.statusCode,Date.now()-start+'ms'));next();}

app.use(logger);
app.use(cors({origin:process.env.CLIENT_ORIGIN,exposedHeaders:['X-Total-Count']}));
app.use(express.json());
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return bad(res, 'Invalid email format');
    }

    if (typeof password !== 'string' || password.length < 8) {
        return bad(res, 'Password must contain at least 8 characters');
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        return bad(res, 'Password must not exceed 72 bytes');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
        email: email.trim().toLowerCase(),
        passwordHash,
        role: 'user'
    });

    res.status(201).json(user);
});
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
        return unauthorized(res, 'Invalid email or password');
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return unauthorized(res, 'Invalid email or password');
    }

    const token = jwt.sign(
        { role: user.role },
        process.env.JWT_SECRET,
        {
            subject: user._id.toString(),
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '1h'
        }
    );

    res.json({ token, user });
});

app.use(
    ['/api/me', '/api/authors', '/api/books', '/api/stats'],
    requireAuth
);

app.get('/api/me', (req, res) => {
    res.json(req.user);
});
app.get('/api/authors', async (req, res) => {
    const authors = await Author.find().sort({ name: 1 });
    res.json(authors);
});

app.get('/api/authors/:id', validateId, async (req, res) => {
    const author = await Author.findById(req.params.id);
    if (!author) return missing(res);
    res.json(author);
});

app.post('/api/authors', async (req, res) => {
    const { name, born } = req.body;
    const author = await Author.create({ name, born });
    res.status(201).json(author);
});

app.patch('/api/authors/:id', requireRole('admin'), validateId, async (req, res) => {
    const updates = {};

    if (req.body.name !== undefined) {
        updates.name = req.body.name;
    }
    if (req.body.born !== undefined) {
        updates.born = req.body.born;
    }
    const author = await Author.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true, runValidators: true }
    );

    if (!author) return missing(res);

    res.json(author);
});

app.delete('/api/authors/:id', requireRole('admin'), validateId, async (req, res) => {
    const author = await Author.findById(req.params.id);

    if (!author) return missing(res);

    const hasBooks = await Book.exists({ author: author._id });

    if (hasBooks) {
        return res.status(409).json({
            error: 'Cannot delete an author with existing books'
        });
    }
    await author.deleteOne();
    res.status(204).end();
});
function bookData(body) {
    const data = {};
    const fields = [
        'title', 'author', 'year',
        'genre', 'read', 'rating', 'tags'
    ];
    for (const field of fields) {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    }
    return data;
}
app.get('/api/books', async (req, res) => {
    const filter = { owner: req.user._id };
    const { genre, read, author, tag, q } = req.query;
    if (genre) filter.genre = genre;
    if (read === 'true' || read === 'false') {
        filter.read = read === 'true';
    }
    if (author) {
        if (!validId(author)) return bad(res, 'Invalid author id');
        filter.author = author;
    }

    if (tag) filter.tags = tag.toLowerCase();

    if (q) {
        const search = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.title = { $regex: search, $options: 'i' };
    }
    const allowedSort = ['title', 'year', 'rating', 'createdAt'];

    const sort = allowedSort.includes(req.query.sort)
        ? req.query.sort
        : 'createdAt';

    const order = req.query.order === 'asc' ? 1 : -1;

    const limit = Math.min(
        50,
        Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const total = await Book.countDocuments(filter);

    const books = await Book.find(filter)
        .populate('author', 'name')
        .sort({ [sort]: order })
        .skip((page - 1) * limit)
        .limit(limit);

    res.set('X-Total-Count', String(total));
    res.json(books);
});

app.get('/api/books/:id', validateId, async (req, res) => {
    const book = await Book.findOne({
        _id: req.params.id,
        owner: req.user._id
    }).populate('author', 'name');

    if (!book) return missing(res);

    res.json(book);
});

app.post('/api/books', async (req, res) => {
    const data = bookData(req.body);

    if (!validId(data.author) || !(await Author.exists({ _id: data.author }))) {
        return bad(res, 'Invalid author');
    }

    const book = await Book.create({
        ...data,
        owner: req.user._id
    });

    await book.populate('author', 'name');

    res.status(201).json(book);
});

async function updateBook(req, res) {
    const book = await Book.findOne({
        _id: req.params.id,
        owner: req.user._id
    });

    if (!book) return missing(res);

    const data = bookData(req.body);

    if (data.author !== undefined) {
        if (!validId(data.author) || !(await Author.exists({ _id: data.author }))) {
            return bad(res, 'Invalid author');
        }
    }

    Object.assign(book, data);

    if (!book.read) book.rating = null;

    await book.save();
    await book.populate('author', 'name');

    res.json(book);
}

app.put('/api/books/:id', validateId, updateBook);

app.patch('/api/books/:id', validateId, updateBook);

app.delete('/api/books/:id', validateId, async (req, res) => {
    const book = await Book.findOneAndDelete({
        _id: req.params.id,
        owner: req.user._id
    });

    if (!book) return missing(res);

    res.status(204).end();
});

app.get('/api/stats', async (req, res) => {
    const books = await Book.find({
        owner: req.user._id
    });

    const totalBooks = books.length;

    const readCount = books.filter(book => book.read).length;

    const unreadCount = totalBooks - readCount;

    const ratedBooks = books.filter(
        book => book.read && typeof book.rating === 'number'
    );

    const averageRating = ratedBooks.length
        ? ratedBooks.reduce((sum, book) => sum + book.rating, 0)
            / ratedBooks.length
        : null;

    res.json({
        totalBooks,
        readCount,
        unreadCount,
        averageRating
    });
});
app.use('/api',(req,res)=>missing(res));

app.use((err,req,res,next)=>{
    if(err.code===11000)return res.status(409).json({error:'Duplicate record'});
    if(err.name==='ValidationError'||err.name==='CastError')return res.status(400).json({error:'Validation failed',details:err.message});
    if(err.type==='entity.parse.failed')return bad(res,'Malformed JSON');
    res.status(500).json({error:'Internal server error'});
});

try{
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([User.init(),Author.init(),Book.init()]);
    app.listen(process.env.PORT||3000,()=>console.log('Server ready'));
}catch(e){
    console.error('Database startup failed',e.message);
    process.exit(1);
}