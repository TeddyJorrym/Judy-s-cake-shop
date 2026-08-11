ALTER TABLE "account" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "session" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "verificationToken" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "account" CASCADE;--> statement-breakpoint
DROP TABLE "session" CASCADE;--> statement-breakpoint
DROP TABLE "verificationToken" CASCADE;--> statement-breakpoint
ALTER TABLE "reviews" DROP CONSTRAINT "reviews_userId_user_id_fk";
--> statement-breakpoint
ALTER TABLE "reviews" DROP CONSTRAINT "reviews_productId_product_id_fk";
--> statement-breakpoint
ALTER TABLE "cart" ALTER COLUMN "items" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cart" ALTER COLUMN "itemsPrice" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cart" ALTER COLUMN "shippingPrice" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cart" ALTER COLUMN "taxPrice" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cart" ALTER COLUMN "totalPrice" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cart" ALTER COLUMN "createdAt" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ALTER COLUMN "isPaid" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ALTER COLUMN "isDelivered" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ALTER COLUMN "createdAt" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "price" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "rating" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "numReviews" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "isFeatured" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "createdAt" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "reviews" ALTER COLUMN "userId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "reviews" ALTER COLUMN "productId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "reviews" ALTER COLUMN "createdAt" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_productId_product_id_fk" FOREIGN KEY ("productId") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" DROP COLUMN "isVerifiedPurchase";