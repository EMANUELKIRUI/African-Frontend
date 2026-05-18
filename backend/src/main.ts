import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { RedisIoAdapter } from "./realtime/redis-io.adapter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const apiPrefix = config.get<string>("API_PREFIX", "api/v1");

  app.use(helmet());
  app.enableCors({
    origin: parseCorsOrigins(config.get<string>("CORS_ORIGINS")),
    credentials: true
  });
  app.setGlobalPrefix(apiPrefix);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  const redisIoAdapter = new RedisIoAdapter(app);
  await redisIoAdapter.connectToRedis();
  app.useWebSocketAdapter(redisIoAdapter);

  if (config.get<string>("SWAGGER_ENABLED", "true") === "true") {
    const swaggerConfig = new DocumentBuilder()
      .setTitle("SokoLink Platform API")
      .setDescription("API-first backend for the African super app marketplace platform.")
      .setVersion("0.1.0")
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup("docs", app, document);
  }

  await app.listen(config.get<number>("PORT", 4000));
}

function parseCorsOrigins(origins?: string) {
  if (!origins || origins.trim() === "*") return true;
  return origins.split(",").map((origin) => origin.trim()).filter(Boolean);
}

bootstrap();
