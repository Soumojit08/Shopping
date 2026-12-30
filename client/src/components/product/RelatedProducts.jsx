import { Link } from "react-router-dom";
import ProductCard from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";

const RelatedProducts = ({ products }) => {
  if (!products || products.length === 0) return null;

  return (
    <section className="border-t border-border bg-secondary/25">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Complete the look
            </p>
            <h2 className="mt-2 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              You may also like
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link to="/shop" />}
            className="w-fit text-xs font-medium tracking-widest uppercase"
          >
            View all pieces
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
          {products.map((item) => (
            <ProductCard key={item.pId} product={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default RelatedProducts;
