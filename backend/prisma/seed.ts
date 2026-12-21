import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables (.env) before seeding.');
  }

  // Clean existing data
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash passwords
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  const customerPasswordHash = await bcrypt.hash('CustomerPassword123!', 10);

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      name: 'Salman Admin',
      email: adminEmail.toLowerCase(),
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      cart: { create: {} },
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Customer',
      email: 'customer@ecommerce.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      cart: { create: {} },
    },
  });

  console.log('👤 Users created:');
  console.log(` - Admin: ${admin.email} (password from ADMIN_PASSWORD env)`);
  console.log(' - Customer: customer@ecommerce.com / CustomerPassword123!');

  // 2. Create Categories
  const electronics = await prisma.category.create({
    data: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Gadgets, devices, smart tech, and accessories.',
    },
  });

  const fashion = await prisma.category.create({
    data: {
      name: 'Fashion',
      slug: 'fashion',
      description: 'Trendy clothing, shoes, and luxury apparel.',
    },
  });

  const homeLiving = await prisma.category.create({
    data: {
      name: 'Home & Living',
      slug: 'home-living',
      description: 'Modern furniture, decor, and comfort items.',
    },
  });

  const sports = await prisma.category.create({
    data: {
      name: 'Sports & Fitness',
      slug: 'sports-fitness',
      description: 'High performance workout gear and sporting essentials.',
    },
  });

  console.log('🏷️ Categories created.');

  // 3. Create Products
  const productsData = [
    {
      title: 'Wireless Noise-Canceling Headphones',
      description:
        'Premium over-ear wireless headphones with active noise cancellation, 40-hour battery life, and high-fidelity sound.',
      price: 199.99,
      stock: 25,
      categoryId: electronics.id,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    },
    {
      title: 'Minimalist Mechanical Keyboard',
      description:
        'Compact mechanical keyboard featuring tactile brown switches, customizable RGB backlighting, and aluminum frame.',
      price: 129.5,
      stock: 18,
      categoryId: electronics.id,
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
    },
    {
      title: 'Ultra-Slim Smartwatch Pro',
      description:
        'Track your health, workouts, sleep, and heart rate with a crisp AMOLED display and 7-day battery life.',
      price: 249.0,
      stock: 12,
      categoryId: electronics.id,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    },
    {
      title: 'Classic Leather Weekend Bag',
      description:
        'Handcrafted genuine full-grain leather duffel bag designed for business trips and weekend getaways.',
      price: 180.0,
      stock: 8,
      categoryId: fashion.id,
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
    },
    {
      title: 'Organic Cotton Crewneck Sweatshirt',
      description:
        'Heavyweight 100% organic cotton fleece sweatshirt with pre-shrunk soft finish for daily comfort.',
      price: 65.0,
      stock: 40,
      categoryId: fashion.id,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80',
    },
    {
      title: 'Urban Explorer Running Sneakers',
      description:
        'Engineered breathable mesh upper with responsive cushioning sole for all-day comfort and road running.',
      price: 110.0,
      stock: 30,
      categoryId: fashion.id,
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
    },
    {
      title: 'Ceramic Pour-Over Coffee Maker Set',
      description:
        'Artisan matte ceramic dripper, heat-resistant glass carafe, and reusable stainless steel filter.',
      price: 48.0,
      stock: 15,
      categoryId: homeLiving.id,
      imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80',
    },
    {
      title: 'Ergonomic Memory Foam Lumbar Cushion',
      description:
        'High-density memory foam support cushion for office chairs, reducing lower back tension and fatigue.',
      price: 38.5,
      stock: 22,
      categoryId: homeLiving.id,
      imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&q=80',
    },
    {
      title: 'Adjustable Dumbbell Set (Pair 5-52.5 lbs)',
      description:
        'Space-saving dial mechanism dumbbell system allowing quick weight adjustments for full-body strength training.',
      price: 349.99,
      stock: 5,
      categoryId: sports.id,
      imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80',
    },
    {
      title: 'Insulated Stainless Steel Water Bottle 32oz',
      description:
        'Double-wall vacuum insulation keeps drinks ice cold for 24 hours or piping hot for 12 hours.',
      price: 28.0,
      stock: 50,
      categoryId: sports.id,
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80',
    },
  ];

  for (const item of productsData) {
    await prisma.product.create({ data: item });
  }

  console.log(`📦 Seeded ${productsData.length} products.`);

  // 4. Create an initial demo order
  const firstProduct = await prisma.product.findFirst();
  if (firstProduct) {
    await prisma.order.create({
      data: {
        userId: customer.id,
        total: firstProduct.price,
        status: 'PAID',
        shippingAddress: '123 Main Street, Suite 4B, New York, NY 10001',
        paymentMethod: 'stripe_mock',
        items: {
          create: [
            {
              productId: firstProduct.id,
              quantity: 1,
              price: firstProduct.price,
            },
          ],
        },
      },
    });
    console.log('🧾 Seeded initial demo order.');
  }

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
