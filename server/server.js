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