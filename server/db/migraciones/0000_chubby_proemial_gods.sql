CREATE TYPE "public"."estado_pedido" AS ENUM('pendiente', 'pagado', 'cancelado');--> statement-breakpoint
CREATE TABLE "categorias" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(60) NOT NULL,
	"descripcion" text,
	"orden" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "categorias_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "pedido_lineas" (
	"id" serial PRIMARY KEY NOT NULL,
	"pedido_id" integer NOT NULL,
	"producto_id" integer NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"precio_unit" integer NOT NULL,
	"cantidad" integer NOT NULL,
	CONSTRAINT "cantidad_positiva" CHECK ("pedido_lineas"."cantidad" > 0),
	CONSTRAINT "precio_unit_positivo" CHECK ("pedido_lineas"."precio_unit" > 0)
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" serial PRIMARY KEY NOT NULL,
	"codigo" varchar(6) NOT NULL,
	"estado" "estado_pedido" DEFAULT 'pendiente' NOT NULL,
	"cliente_nombre" varchar(120) NOT NULL,
	"cliente_email" varchar(160) NOT NULL,
	"direccion_envio" text NOT NULL,
	"total" integer NOT NULL,
	"stripe_payment_intent_id" varchar(255),
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"pagado_en" timestamp with time zone,
	"enviado_en" timestamp with time zone,
	CONSTRAINT "pedidos_codigo_unique" UNIQUE("codigo"),
	CONSTRAINT "pedidos_stripe_payment_intent_id_unique" UNIQUE("stripe_payment_intent_id"),
	CONSTRAINT "total_no_negativo" CHECK ("pedidos"."total" >= 0)
);
--> statement-breakpoint
CREATE TABLE "productos" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"descripcion" text,
	"notas_olfativas" text[] DEFAULT '{}' NOT NULL,
	"familia_id" integer NOT NULL,
	"precio" integer NOT NULL,
	"imagen_url" text,
	"orden" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "precio_positivo" CHECK ("productos"."precio" > 0)
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(160) NOT NULL,
	"nombre" varchar(60) NOT NULL,
	"hash_clave" text NOT NULL,
	"version_sesion" integer DEFAULT 1 NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "pedido_lineas" ADD CONSTRAINT "pedido_lineas_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedido_lineas" ADD CONSTRAINT "pedido_lineas_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_familia_id_categorias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."categorias"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedido_lineas_pedido_idx" ON "pedido_lineas" USING btree ("pedido_id");--> statement-breakpoint
CREATE INDEX "pedidos_estado_creado_idx" ON "pedidos" USING btree ("estado","creado_en");--> statement-breakpoint
CREATE INDEX "productos_activo_orden_idx" ON "productos" USING btree ("activo","orden");