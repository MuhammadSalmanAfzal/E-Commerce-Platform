import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/prisma';
import bcrypt from 'bcryptjs';

// Mock prisma for automated unit & integration testing
jest.mock('../src/config/prisma', () => {
  return {
    __esModule: true,
    default: {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
      category: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
      product: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      cart: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      cartItem: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      order: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
      },
      orderItem: {
        create: jest.fn(),
      },
      $transaction: jest.fn(),
      $connect: jest.fn(),
      $disconnect: jest.fn(),
    },
    prisma: {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
      category: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
      product: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      cart: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      cartItem: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      order: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
      },
      orderItem: {
        create: jest.fn(),
      },
      $transaction: jest.fn(),
      $connect: jest.fn(),
      $disconnect: jest.fn(),
    },
  };
});

describe('E-Commerce Platform REST API Test Suite', () => {
  let customerToken: string;
  let adminToken: string;

  const mockUser = {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Customer Test',
    email: 'customer@test.com',
    passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
    role: 'CUSTOMER',
    activeSessionId: 'session-customer-1',
    createdAt: new Date(),
  };

  const mockAdmin = {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'Admin Test',
    email: 'admin@test.com',
    passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
    role: 'ADMIN',
    activeSessionId: 'session-admin-1',
    createdAt: new Date(),
  };

  const mockCategory = {
    id: '33333333-3333-3333-3333-333333333333',
    name: 'Electronics',
    slug: 'electronics',
    description: 'Electronic items',
  };

  const mockProduct = {
    id: '44444444-4444-4444-4444-444444444444',
    title: 'Test Headphones',
    description: 'High quality sound',
    price: 99.99,
    stock: 20,
    categoryId: mockCategory.id,
    imageUrl: 'https://example.com/headphones.jpg',
    category: mockCategory,
    createdAt: new Date(),
  };

  beforeAll(async () => {
    // Generate valid tokens for tests using the app's jwt helper
    const { signToken } = require('../src/utils/jwt');
    customerToken = signToken({
      userId: mockUser.id,
      email: mockUser.email,
      role: 'CUSTOMER',
      sessionId: mockUser.activeSessionId,
    });
    adminToken = signToken({
      userId: mockAdmin.id,
      email: mockAdmin.email,
      role: 'ADMIN',
      sessionId: mockAdmin.activeSessionId,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // 1. Health check
  it('1. GET /api/health should return 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  // 2. Auth: Register new user
  it('2. POST /api/auth/register should register a new customer', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);

    const res = await request(app).post('/api/auth/register').send({
      name: 'Customer Test',
      email: 'customer@test.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('customer@test.com');
  });

  // 3. Auth: Register duplicate email rejection
  it('3. POST /api/auth/register should reject already registered email', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const res = await request(app).post('/api/auth/register').send({
      name: 'Customer Test',
      email: 'customer@test.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  // 4. Auth: Login with valid credentials
  it('4. POST /api/auth/login should log in with valid credentials', async () => {
    jest.spyOn(bcrypt, 'compare').mockImplementation(async () => true);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const res = await request(app).post('/api/auth/login').send({
      email: 'customer@test.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  // 5. Auth: Login with wrong password
  it('5. POST /api/auth/login should fail with invalid credentials', async () => {
    jest.spyOn(bcrypt, 'compare').mockImplementation(async () => false);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const res = await request(app).post('/api/auth/login').send({
      email: 'customer@test.com',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  // 6. Auth: GET /api/auth/me without token
  it('6. GET /api/auth/me should reject request without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  // 7. Auth: GET /api/auth/me with valid token
  it('7. GET /api/auth/me should return user profile with valid token', async () => {
    (prisma.user.findUnique as jest.Mock)
      .mockResolvedValueOnce({
        id: mockUser.id,
        role: mockUser.role,
        activeSessionId: mockUser.activeSessionId,
      })
      .mockResolvedValueOnce({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: mockUser.role,
        createdAt: mockUser.createdAt,
        cart: { items: [] },
      });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(mockUser.email);
  });

  // 8. Products: GET /api/products list
  it('8. GET /api/products should return product list with pagination', async () => {
    (prisma.product.count as jest.Mock).mockResolvedValue(1);
    (prisma.product.findMany as jest.Mock).mockResolvedValue([mockProduct]);

    const res = await request(app).get('/api/products?page=1&limit=10');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });

  // 9. Products: GET /api/products/:id success
  it('9. GET /api/products/:id should return single product details', async () => {
    (prisma.product.findUnique as jest.Mock).mockResolvedValue(mockProduct);

    const res = await request(app).get(`/api/products/${mockProduct.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.product.id).toBe(mockProduct.id);
  });

  // 10. Products: GET /api/products/:id 404
  it('10. GET /api/products/:id should return 404 for non-existent product', async () => {
    (prisma.product.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get('/api/products/00000000-0000-0000-0000-000000000000');

    expect(res.status).toBe(404);
  });

  // 11. Products: POST /api/products rejected for non-admin
  it('11. POST /api/products should be forbidden for regular customer', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockUser.id,
      role: mockUser.role,
      activeSessionId: mockUser.activeSessionId,
    });

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        title: 'New Product',
        description: 'Testing forbidden access',
        price: 50,
        stock: 10,
        categoryId: mockCategory.id,
      });

    expect(res.status).toBe(403);
  });

  // 12. Products: POST /api/products allowed for admin
  it('12. POST /api/products should allow admin to create product', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockAdmin.id,
      role: mockAdmin.role,
      activeSessionId: mockAdmin.activeSessionId,
    });
    (prisma.category.findUnique as jest.Mock).mockResolvedValue(mockCategory);
    (prisma.product.create as jest.Mock).mockResolvedValue(mockProduct);

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Test Headphones',
        description: 'High quality sound description',
        price: 99.99,
        stock: 20,
        categoryId: mockCategory.id,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.product.title).toBe('Test Headphones');
  });

  // 13. Cart: GET /api/cart
  it('13. GET /api/cart should retrieve user cart', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockUser.id,
      role: mockUser.role,
      activeSessionId: mockUser.activeSessionId,
    });
    (prisma.cart.findUnique as jest.Mock).mockResolvedValue({
      id: 'cart-1',
      userId: mockUser.id,
      items: [
        {
          id: 'item-1',
          quantity: 2,
          product: mockProduct,
        },
      ],
    });

    const res = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.cart.totalItems).toBe(2);
    expect(res.body.data.cart.subtotal).toBe(199.98);
  });

  // 14. Cart: POST /api/cart/items
  it('14. POST /api/cart/items should add an item to the cart', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockUser.id,
      role: mockUser.role,
      activeSessionId: mockUser.activeSessionId,
    });
    (prisma.product.findUnique as jest.Mock).mockResolvedValue(mockProduct);
    (prisma.cart.findUnique as jest.Mock).mockResolvedValue({ id: 'cart-1', userId: mockUser.id });
    (prisma.cartItem.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.cartItem.create as jest.Mock).mockResolvedValue({
      id: 'item-1',
      productId: mockProduct.id,
      quantity: 1,
      product: mockProduct,
    });

    const res = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId: mockProduct.id,
        quantity: 1,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.cartItem).toBeDefined();
  });

  // 15. Admin: GET /api/admin/stats forbidden for customer
  it('15. GET /api/admin/stats should return 403 for customer', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockUser.id,
      role: mockUser.role,
      activeSessionId: mockUser.activeSessionId,
    });

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
  });

  // 16. Admin cannot place orders or use cart
  it('16. POST /api/orders should return 403 for admin', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockAdmin.id,
      role: mockAdmin.role,
      activeSessionId: mockAdmin.activeSessionId,
    });

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        shippingAddress: '123 Admin Street',
        paymentMethod: 'stripe_mock',
      });

    expect(res.status).toBe(403);
  });

  // 17. Register always assigns CUSTOMER role even if ADMIN is sent
  it('17. POST /api/auth/register should always create a CUSTOMER account', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);

    const res = await request(app).post('/api/auth/register').send({
      name: 'Attempt Admin',
      email: 'newuser@test.com',
      password: 'Password123!',
      role: 'ADMIN',
    });

    expect(res.status).toBe(201);
    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: 'CUSTOMER',
        }),
      })
    );
  });

  // 18. Single-session check rejects stale sessionId
  it('18. GET /api/auth/me should return 401 when sessionId does not match activeSessionId', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: mockUser.id,
      role: mockUser.role,
      activeSessionId: 'different-browser-session',
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(401);
  });

  // 19. Forgot password allowed for customer, forbidden for admin
  it('19. POST /api/auth/forgot-password should generate reset token for customer and reject admin', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(mockUser);
    const customerRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: mockUser.email });
    expect(customerRes.status).toBe(200);
    expect(customerRes.body.data.resetToken).toBeDefined();

    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(mockAdmin);
    const adminRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: mockAdmin.email });
    expect(adminRes.status).toBe(403);
  });

  // 20. Reset password updates customer password
  it('20. POST /api/auth/reset-password should update customer password with valid token', async () => {
    const { signPasswordResetToken } = require('../src/utils/jwt');
    const resetToken = signPasswordResetToken({
      userId: mockUser.id,
      email: mockUser.email,
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValue(mockUser);

    const res = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      newPassword: 'NewPassword123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  // 21. Weak passwords rejected on registration and reset
  it('21. POST /api/auth/register should reject weak passwords', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak User',
      email: 'weak@test.com',
      password: 'password123',
    });

    expect(res.status).toBe(422);
  });
});
