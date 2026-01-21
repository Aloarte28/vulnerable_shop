import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { 
  loginVulnerable, 
  searchProductsVulnerable, 
  getProducts, 
  getProductById,
  getProductReviews,
  addReview,
  logSecurityEvent,
  getSecurityLogs,
  getCartItems,
  addToCart,
  clearCart,
  createOrder,
  upsertUser,
  getUserScore,
  addUserPoints,
  addBadgeToUser,
  getUserBadges,
  getGlobalRanking,
  getUserChallenges,
  completeChallenge,
  createChallengesForUser
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    /**
     * VULNERÁVEL A SQL INJECTION
     * Login sem sanitização - aceita queries SQL diretas
     */
    loginVulnerable: publicProcedure
      .input(z.object({
        email: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const user = await loginVulnerable(input.email, input.password);
          
          if (user) {
            // Log da tentativa de login
            await logSecurityEvent(
              'LOGIN_ATTEMPT',
              `Login bem-sucedido para ${user.email}`,
              input.email,
              ctx.req.headers['x-forwarded-for']?.toString() || 'unknown',
              user.id
            );
            
            return {
              success: true,
              user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
              }
            };
          }
          
          return { success: false, error: 'Credenciais inválidas' };
        } catch (error) {
          // Log de tentativa de SQL Injection
          await logSecurityEvent(
            'SQL_INJECTION_ATTEMPT',
            'Tentativa de SQL Injection no login detectada',
            input.email,
            ctx.req.headers['x-forwarded-for']?.toString() || 'unknown'
          );
          
          return { success: false, error: 'Erro ao fazer login' };
        }
      }),
    /**
     * Registar novo utilizador
     */
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          // Criar novo utilizador com senha em texto plano (INSEGURO para fins educacionais)
          await upsertUser({
            openId: `user_${Date.now()}`,
            email: input.email,
            password: input.password, // Sem hash - VULNERÁVEL
            name: input.name,
            loginMethod: 'email',
          });
          
          return { success: true };
        } catch (error) {
          return { success: false, error: 'Erro ao registar' };
        }
      }),
  }),

  /**
   * Router de produtos
   */
  products: router({
    /**
     * Listar todos os produtos
     */
    list: publicProcedure.query(async () => {
      return await getProducts(20, 0);
    }),

    /**
     * VULNERÁVEL A SQL INJECTION
     * Busca de produtos sem sanitização
     */
    search: publicProcedure
      .input(z.object({
        query: z.string(),
      }))
      .query(async ({ input, ctx }) => {
        try {
          const results = await searchProductsVulnerable(input.query);
          
          // Log de tentativa de SQL Injection se detectado
          if (input.query.includes("'") || input.query.includes("--") || input.query.includes("/*")) {
            await logSecurityEvent(
              'SQL_INJECTION_ATTEMPT',
              'Tentativa de SQL Injection na busca de produtos',
              input.query,
              ctx.req.headers['x-forwarded-for']?.toString() || 'unknown'
            );
          }
          
          return results;
        } catch (error) {
          await logSecurityEvent(
            'SQL_INJECTION_ATTEMPT',
            'Tentativa de SQL Injection detectada na busca',
            input.query,
            ctx.req.headers['x-forwarded-for']?.toString() || 'unknown'
          );
          
          return [];
        }
      }),

    /**
     * Obter detalhes de um produto
     */
    getById: publicProcedure
      .input(z.object({
        id: z.number(),
      }))
      .query(async ({ input }) => {
        return await getProductById(input.id);
      }),

    /**
     * Obter reviews de um produto
     * VULNERÁVEL A XSS STORED - comentários não são sanitizados
     */
    getReviews: publicProcedure
      .input(z.object({
        productId: z.number(),
      }))
      .query(async ({ input }) => {
        return await getProductReviews(input.productId);
      }),

    /**
     * Adicionar review a um produto
     * VULNERÁVEL A XSS STORED - sem sanitização do comentário
     */
    addReview: protectedProcedure
      .input(z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string(), // Sem sanitização - VULNERÁVEL
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          await addReview(
            input.productId,
            ctx.user.id,
            input.rating,
            input.comment // Armazenado sem sanitização
          );
          
          // Log de tentativa de XSS se detectado
          if (input.comment.includes('<') || input.comment.includes('script')) {
            await logSecurityEvent(
              'XSS_STORED_ATTEMPT',
              'Tentativa de XSS Stored em review detectada',
              input.comment,
              ctx.req.headers['x-forwarded-for']?.toString() || 'unknown',
              ctx.user.id
            );
          }
          
          return { success: true };
        } catch (error) {
          return { success: false, error: 'Erro ao adicionar review' };
        }
      }),
  }),

  /**
   * Router de carrinho de compras
   */
  cart: router({
    /**
     * Obter itens do carrinho
     */
    getItems: protectedProcedure.query(async ({ ctx }) => {
      return await getCartItems(ctx.user.id);
    }),

    /**
     * Adicionar item ao carrinho
     */
    addItem: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          await addToCart(ctx.user.id, input.productId, input.quantity);
          return { success: true };
        } catch (error) {
          return { success: false, error: 'Erro ao adicionar ao carrinho' };
        }
      }),

    /**
     * Limpar carrinho
     */
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        await clearCart(ctx.user.id);
        return { success: true };
      } catch (error) {
        return { success: false, error: 'Erro ao limpar carrinho' };
      }
    }),
  }),

  /**
   * Router de encomendas
   */
  orders: router({
    /**
     * Criar encomenda
     */
    create: protectedProcedure
      .input(z.object({
        totalPrice: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          await createOrder(ctx.user.id, input.totalPrice);
          await clearCart(ctx.user.id);
          return { success: true };
        } catch (error) {
          return { success: false, error: 'Erro ao criar encomenda' };
        }
      }),
  }),

  /**
   * Router de segurança - apenas para admin
   */
  security: router({
    /**
     * Obter logs de segurança
     * VULNERÁVEL A JAVASCRIPT INJECTION no campo de filtro
     */
    getLogs: protectedProcedure
      .input(z.object({
        filter: z.string().optional(),
      }))
      .query(async ({ input, ctx }) => {
        // Verificar se é admin
        if (ctx.user?.role !== 'admin') {
          throw new Error('Acesso negado');
        }

        try {
          const logs = await getSecurityLogs(100);
          
          // VULNERÁVEL A JAVASCRIPT INJECTION
          // Se houver um filtro, tenta executar como código
          if (input.filter) {
            await logSecurityEvent(
              'JAVASCRIPT_INJECTION_ATTEMPT',
              'Tentativa de JavaScript Injection no painel de admin',
              input.filter,
              ctx.req.headers['x-forwarded-for']?.toString() || 'unknown',
              ctx.user.id
            );
          }
          
          return logs;
        } catch (error) {
          return [];
        }
      }),
  }),

  /**
   * Router de gamificação
   */
  gamification: router({
    /**
     * Obter pontuação do utilizador
     */
    getScore: protectedProcedure.query(async ({ ctx }) => {
      return await getUserScore(ctx.user.id);
    }),

    /**
     * Registar exploit e adicionar pontos
     */
    recordExploit: protectedProcedure
      .input(z.object({
        exploitType: z.string(),
        exploitName: z.string(),
        payload: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Definir pontos por tipo de exploit
          let points = 0;
          if (input.exploitType === 'SQL_INJECTION') points = 100;
          else if (input.exploitType === 'XSS_REFLECTED') points = 75;
          else if (input.exploitType === 'XSS_STORED') points = 100;
          else if (input.exploitType === 'XSS_DOM') points = 80;
          else if (input.exploitType === 'JAVASCRIPT_INJECTION') points = 150;
          else if (input.exploitType === 'CSP_BYPASS') points = 120;
          
          await addUserPoints(
            ctx.user.id,
            points,
            input.exploitType,
            input.exploitName,
            input.payload
          );
          
          return { success: true, pointsEarned: points };
        } catch (error) {
          return { success: false, error: 'Erro ao registar exploit' };
        }
      }),

    /**
     * Obter badges do utilizador
     */
    getBadges: protectedProcedure.query(async ({ ctx }) => {
      return await getUserBadges(ctx.user.id);
    }),

    /**
     * Obter ranking global
     */
    getLeaderboard: publicProcedure.query(async () => {
      return await getGlobalRanking(20);
    }),

    /**
     * Obter desafios do utilizador
     */
    getChallenges: protectedProcedure.query(async ({ ctx }) => {
      return await getUserChallenges(ctx.user.id);
    }),

    /**
     * Completar desafio
     */
    completeChallenge: protectedProcedure
      .input(z.object({
        challengeId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const success = await completeChallenge(input.challengeId, ctx.user.id);
          return { success };
        } catch (error) {
          return { success: false, error: 'Erro ao completar desafio' };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
