CREATE TABLE "assets" (
	"id" varchar(128) PRIMARY KEY NOT NULL,
	"type" varchar(32) NOT NULL,
	"r2_key" varchar(512) NOT NULL,
	"url" varchar(1024) NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"prompt" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
