import { Link } from "react-router-dom";
import { IconArrowRight } from "@tabler/icons-react";
import { categories } from "@/lib/products";

const CategoryTriptych = () => {
  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl px-4 pb-16 sm:px-10 sm:pb-24 lg:px-12 lg:pb-28"
    >
      <div className="mb-8 flex items-end justify-between sm:mb-10">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Categories
          </p>
          <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-4xl">
            Curated wardrobe
          </h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        {categories.map((cat) => (
          <Link
            key={cat.index}
            to={`/shop?category=${cat.slug}`}
            className={`group flex min-h-64 flex-col justify-between rounded-3xl border p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 sm:min-h-96 sm:p-9 ${cat.surface} ${cat.borderColor}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium tracking-widest uppercase ${cat.mutedText}`}
              >
                {cat.index}
              </span>
              <span
                className={`text-xs font-medium tracking-widest uppercase ${cat.mutedText}`}
              >
                {cat.count}
              </span>
            </div>

            <div className="mt-10 sm:mt-0">
              <h3 className="font-heading text-2xl font-medium tracking-tight sm:text-4xl">
                {cat.title}
              </h3>
              <p
                className={`mt-3 max-w-xs text-sm leading-relaxed ${cat.mutedText}`}
              >
                {cat.subtitle}
              </p>
              <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase sm:mt-7">
                <span>Explore</span>
                <IconArrowRight
                  stroke={1.5}
                  className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoryTriptych;
