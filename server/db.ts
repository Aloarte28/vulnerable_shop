import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, reviews, cartItems, orders, securityLogs, userScores, badges, challenges, exploitHistory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * VULNERÁVEL A SQL INJECTION - Busca de produtos sem prepared statements
 * Este é um exemplo intencional de código inseguro para fins educacionais
 */
export async function searchProductsVulnerable(query: string) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    // Concatenação direta de strings - VULNERÁVEL A SQL INJECTION
    const sql = `SELECT * FROM products WHERE name LIKE '%${query}%' OR description LIKE '%${query}%'`;
    const result = await db.execute(sql as any);
    return (result[0] as unknown) as any[];
  } catch (error) {
    console.error('[Database] Search error:', error);
    return [];
  }
}

/**
 * VULNERÁVEL A SQL INJECTION - Login sem prepared statements
 * Este é um exemplo intencional de código inseguro para fins educacionais
 */
export async function loginVulnerable(email: string, password: string) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    // Concatenação direta de strings - VULNERÁVEL A SQL INJECTION
    const sql = `SELECT * FROM users WHERE email = '${email}' AND password = '${password}'`;
    const result = await db.execute(sql as any);
    const rows = (result[0] as unknown) as any[];
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error('[Database] Login error:', error);
    return null;
  }
}

/**
 * Obter produtos com paginação
 */
export async function getProducts(limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(products).limit(limit).offset(offset);
    return result;
  } catch (error) {
    console.error('[Database] Get products error:', error);
    return [];
  }
}

/**
 * Obter produto por ID
 */
export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('[Database] Get product error:', error);
    return null;
  }
}

/**
 * Obter reviews de um produto - VULNERÁVEL A XSS STORED
 * Os comentários não são sanitizados no backend
 */
export async function getProductReviews(productId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(reviews).where(eq(reviews.productId, productId));
    return result;
  } catch (error) {
    console.error('[Database] Get reviews error:', error);
    return [];
  }
}

/**
 * Adicionar review - VULNERÁVEL A XSS STORED
 */
export async function addReview(productId: number, userId: number, rating: number, comment: string) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(reviews).values({
      productId,
      userId,
      rating,
      comment, // Sem sanitização - VULNERÁVEL
    });
    return result;
  } catch (error) {
    console.error('[Database] Add review error:', error);
    return null;
  }
}

/**
 * Registar tentativa de exploit nos logs de segurança
 */
export async function logSecurityEvent(type: string, description: string, payload: string, ipAddress: string, userId?: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(securityLogs).values({
      type,
      description,
      payload,
      ipAddress,
      userId,
    });
    return result;
  } catch (error) {
    console.error('[Database] Log security event error:', error);
    return null;
  }
}

/**
 * Obter logs de segurança
 */
export async function getSecurityLogs(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(securityLogs).orderBy(desc(securityLogs.createdAt)).limit(limit);
    return result;
  } catch (error) {
    console.error('[Database] Get security logs error:', error);
    return [];
  }
}

/**
 * Obter carrinho do utilizador
 */
export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
    return result;
  } catch (error) {
    console.error('[Database] Get cart items error:', error);
    return [];
  }
}

/**
 * Adicionar item ao carrinho
 */
export async function addToCart(userId: number, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(cartItems).values({
      userId,
      productId,
      quantity,
    });
    return result;
  } catch (error) {
    console.error('[Database] Add to cart error:', error);
    return null;
  }
}

/**
 * Limpar carrinho do utilizador
 */
export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.delete(cartItems).where(eq(cartItems.userId, userId));
    return result;
  } catch (error) {
    console.error('[Database] Clear cart error:', error);
    return null;
  }
}

/**
 * Criar encomenda
 */
export async function createOrder(userId: number, totalPrice: string) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(orders).values({
      userId,
      totalPrice,
      status: 'pending',
    });
    return result;
  } catch (error) {
    console.error('[Database] Create order error:', error);
    return null;
  }
}

// Importar os
/**
 * Obter ou criar pontuação do utilizador
 */
export async function getUserScore(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.select().from(userScores).where(eq(userScores.userId, userId)).limit(1);
    if (result.length > 0) {
      return result[0];
    }
    
    // Criar nova pontuação se não existir
    await db.insert(userScores).values({
      userId,
      totalScore: 0,
    });
    
    const newResult = await db.select().from(userScores).where(eq(userScores.userId, userId)).limit(1);
    return newResult[0] || null;
  } catch (error) {
    console.error('[Database] Get user score error:', error);
    return null;
  }
}

/**
 * Adicionar pontos ao utilizador
 */
export async function addUserPoints(userId: number, points: number, exploitType: string, exploitName: string, payload?: string) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    // Registar no histórico de exploração
    await db.insert(exploitHistory).values({
      userId,
      exploitType,
      exploitName,
      pointsEarned: points,
      payload,
      successful: true,
    });
    
    // Atualizar pontuação do utilizador
    const userScore = await getUserScore(userId);
    if (userScore) {
      const newTotal = (userScore.totalScore || 0) + points;
      
      // Atualizar categoria de pontos
      let updateData: any = {
        totalScore: newTotal,
        exploitsCompleted: (userScore.exploitsCompleted || 0) + 1,
      };
      
      if (exploitType === 'SQL_INJECTION') {
        updateData.sqlInjectionScore = (userScore.sqlInjectionScore || 0) + points;
      } else if (exploitType.includes('XSS')) {
        updateData.xssScore = (userScore.xssScore || 0) + points;
      } else if (exploitType === 'JAVASCRIPT_INJECTION') {
        updateData.jsInjectionScore = (userScore.jsInjectionScore || 0) + points;
      } else if (exploitType === 'CSP_BYPASS') {
        updateData.cspBypassScore = (userScore.cspBypassScore || 0) + points;
      }
      
      await db.update(userScores).set(updateData).where(eq(userScores.userId, userId));
    }
    
    return true;
  } catch (error) {
    console.error('[Database] Add user points error:', error);
    return false;
  }
}

/**
 * Adicionar badge ao utilizador
 */
export async function addBadgeToUser(userId: number, badgeType: string, badgeName: string, description: string, icon: string, points: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    await db.insert(badges).values({
      userId,
      badgeType,
      badgeName,
      description,
      icon,
      pointsAwarded: points,
    });
    
    // Atualizar contador de badges
    const userScore = await getUserScore(userId);
    if (userScore) {
      await db.update(userScores).set({
        badgesEarned: (userScore.badgesEarned || 0) + 1,
        totalScore: (userScore.totalScore || 0) + points,
      }).where(eq(userScores.userId, userId));
    }
    
    return true;
  } catch (error) {
    console.error('[Database] Add badge error:', error);
    return false;
  }
}

/**
 * Obter badges do utilizador
 */
export async function getUserBadges(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(badges).where(eq(badges.userId, userId));
    return result;
  } catch (error) {
    console.error('[Database] Get user badges error:', error);
    return [];
  }
}

/**
 * Obter ranking global
 */
export async function getGlobalRanking(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(userScores).orderBy(desc(userScores.totalScore)).limit(limit);
    return result;
  } catch (error) {
    console.error('[Database] Get global ranking error:', error);
    return [];
  }
}

/**
 * Obter desafios do utilizador
 */
export async function getUserChallenges(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select().from(challenges).where(eq(challenges.userId, userId));
    return result;
  } catch (error) {
    console.error('[Database] Get user challenges error:', error);
    return [];
  }
}

/**
 * Completar desafio
 */
export async function completeChallenge(challengeId: number, userId: number) {
  const db = await getDb();
  if (!db) return false;
  
  try {
    const challenge = await db.select().from(challenges).where(eq(challenges.id, challengeId)).limit(1);
    if (challenge.length === 0) return false;
    
    const challengeData = challenge[0];
    
    // Marcar como completo
    await db.update(challenges).set({
      completed: true,
      completedAt: new Date(),
    }).where(eq(challenges.id, challengeId));
    
    // Adicionar pontos
    await addUserPoints(userId, challengeData.pointsReward || 0, 'CHALLENGE', challengeData.challengeName);
    
    return true;
  } catch (error) {
    console.error('[Database] Complete challenge error:', error);
    return false;
  }
}

/**
 * Criar desafios para utilizador
 */
export async function createChallengesForUser(userId: number) {
  const db = await getDb();
  if (!db) return false;
  
  try {
    const defaultChallenges = [
      {
        challengeType: 'SQL_INJECTION',
        challengeName: 'Explorador de SQL',
        description: 'Encontre uma vulnerabilidade de SQL Injection',
        difficulty: 'easy',
        pointsReward: 50,
      },
      {
        challengeType: 'XSS',
        challengeName: 'Caçador de XSS',
        description: 'Encontre uma vulnerabilidade de XSS',
        difficulty: 'medium',
        pointsReward: 75,
      },
      {
        challengeType: 'JS_INJECTION',
        challengeName: 'Mestre do JavaScript',
        description: 'Execute código JavaScript injetado',
        difficulty: 'hard',
        pointsReward: 100,
      },
    ];
    
    for (const challenge of defaultChallenges) {
      await db.insert(challenges).values({
        userId,
        ...challenge,
      });
    }
    
    return true;
  } catch (error) {
    console.error('[Database] Create challenges error:', error);
    return false;
  }
}
