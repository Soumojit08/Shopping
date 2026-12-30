CREATE TABLE "store_settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"announcement_text" text DEFAULT 'Complimentary express shipping over ₹2,000 · AW 26' NOT NULL,
	"announcement_enabled" boolean DEFAULT true NOT NULL,
	"free_shipping_threshold" numeric DEFAULT '2000' NOT NULL,
	"flat_shipping_fee" numeric DEFAULT '99' NOT NULL,
	"support_email" text DEFAULT 'support@spitty.in' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
