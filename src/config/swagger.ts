import swaggerJSDoc from 'swagger-jsdoc';

const isProduction = process.env.NODE_ENV === 'production';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Booking API',
      version: '1.0.0',
      description:
        'REST API for an appointment booking system, built with Node.js, TypeScript, Express, Prisma, and PostgreSQL.',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Local server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Health', description: 'Service health check' },
      { name: 'Auth', description: 'Authentication' },
      { name: 'Services', description: 'Bookable services' },
      { name: 'Appointments', description: 'Appointment lifecycle' },
    ],
  },
  // In Docker, the compiled files are in dist and the JSDoc comments are preserved
  apis: isProduction
    ? ['./dist/**/*.routes.js', './dist/app.js']
    : ['./src/**/*.routes.ts', './src/app.ts'],
};

export const swaggerSpec = swaggerJSDoc(options);