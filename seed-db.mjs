import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  // Limpar dados existentes
  await connection.execute('DELETE FROM reviews');
  await connection.execute('DELETE FROM cartItems');
  await connection.execute('DELETE FROM orderItems');
  await connection.execute('DELETE FROM orders');
  await connection.execute('DELETE FROM products');
  await connection.execute('DELETE FROM users');

  // Inserir utilizadores de teste
  const users = [
    {
      openId: 'test_user_1',
      name: 'Utilizador Teste',
      email: 'test@example.com',
      password: 'password123',
      loginMethod: 'email',
      role: 'user',
    },
    {
      openId: 'test_admin',
      name: 'Admin Teste',
      email: 'admin@example.com',
      password: 'admin123',
      loginMethod: 'email',
      role: 'admin',
    },
  ];

  for (const user of users) {
    await connection.execute(
      'INSERT INTO users (openId, name, email, password, loginMethod, role) VALUES (?, ?, ?, ?, ?, ?)',
      [user.openId, user.name, user.email, user.password, user.loginMethod, user.role]
    );
  }

  console.log('✓ Utilizadores inseridos');

  // Inserir produtos
  const products = [
    {
      name: 'Laptop Gaming',
      description: 'Laptop de alta performance para gaming e desenvolvimento',
      price: '1299.99',
      stock: 5,
      category: 'Eletrônicos',
      image: 'https://via.placeholder.com/300x200?text=Laptop+Gaming',
    },
    {
      name: 'Mouse Mecânico',
      description: 'Mouse com switches mecânicos RGB',
      price: '89.99',
      stock: 20,
      category: 'Periféricos',
      image: 'https://via.placeholder.com/300x200?text=Mouse',
    },
    {
      name: 'Teclado Mecânico',
      description: 'Teclado mecânico com iluminação RGB',
      price: '149.99',
      stock: 15,
      category: 'Periféricos',
      image: 'https://via.placeholder.com/300x200?text=Teclado',
    },
    {
      name: 'Monitor 4K',
      description: 'Monitor 4K de 27 polegadas com 144Hz',
      price: '599.99',
      stock: 8,
      category: 'Monitores',
      image: 'https://via.placeholder.com/300x200?text=Monitor',
    },
    {
      name: 'Webcam 1080p',
      description: 'Webcam Full HD com microfone integrado',
      price: '79.99',
      stock: 12,
      category: 'Periféricos',
      image: 'https://via.placeholder.com/300x200?text=Webcam',
    },
    {
      name: 'Headset Gamer',
      description: 'Headset com som surround 7.1',
      price: '129.99',
      stock: 18,
      category: 'Áudio',
      image: 'https://via.placeholder.com/300x200?text=Headset',
    },
  ];

  const productIds = [];
  for (const product of products) {
    const result = await connection.execute(
      'INSERT INTO products (name, description, price, stock, category, image) VALUES (?, ?, ?, ?, ?, ?)',
      [product.name, product.description, product.price, product.stock, product.category, product.image]
    );
    productIds.push(result[0].insertId);
  }

  console.log('✓ Produtos inseridos');

  // Inserir reviews de exemplo
  const reviews = [
    {
      productId: productIds[0],
      userId: 1,
      rating: 5,
      comment: 'Excelente laptop! Muito rápido e confiável.',
    },
    {
      productId: productIds[0],
      userId: 2,
      rating: 4,
      comment: 'Bom custo-benefício, recomendo!',
    },
    {
      productId: productIds[1],
      userId: 1,
      rating: 5,
      comment: 'Mouse muito responsivo, perfeito para gaming.',
    },
  ];

  for (const review of reviews) {
    await connection.execute(
      'INSERT INTO reviews (productId, userId, rating, comment) VALUES (?, ?, ?, ?)',
      [review.productId, review.userId, review.rating, review.comment]
    );
  }

  console.log('✓ Reviews inseridos');

  console.log('\n✅ Base de dados populada com sucesso!');
  console.log('\nCredenciais de teste:');
  console.log('Utilizador: test@example.com / password123');
  console.log('Admin: admin@example.com / admin123');

} catch (error) {
  console.error('❌ Erro ao popular base de dados:', error);
  process.exit(1);
} finally {
  await connection.end();
}
