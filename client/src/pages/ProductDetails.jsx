import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { IconArrowLeft } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfoPanel from "@/components/product/ProductInfoPanel";
import ProductReviews from "@/components/product/ProductReviews";
import RelatedProducts from "@/components/product/RelatedProducts";
import ProductDetailsSkeleton from "@/components/product/ProductDetailsSkeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";

const ProductDetails = () => {
  const { id } = useParams();
  const [retryCount, setRetryCount] = useState(0);

  const requestKey = `${id}:${retryCount}`;
  const [state, setState] = useState({
    key: "",
    product: null,
    related: [],
    error: "",
  });

  useEffect(() => {
    let active = true;
    const currentKey = requestKey;

    const loadProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        if (!active) return;

        setState({
          key: currentKey,
          product: response.data?.data || null,
          related: response.data?.related || [],
          error: "",
        });
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch product details:", err);
        const message =
          err.response?.status === 404
            ? "This piece is no longer available."
            : "Could not load product details. Please try again.";
        setState({
          key: currentKey,
          product: null,
          related: [],
          error: message,
        });
      }
    };

    loadProduct();
    return () => {
      active = false;
    };
  }, [id, requestKey]);

  const loading = state.key !== requestKey;
  const { product, related, error } = state;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {loading ? (
          <ProductDetailsSkeleton />
        ) : error || !product ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-8">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Spitty Archive
            </p>
            <h1 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              {error || "Product not found"}
            </h1>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setRetryCount((prev) => prev + 1)}
                className="text-xs font-medium tracking-widest uppercase"
              >
                Try again
              </Button>
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="text-xs font-medium tracking-widest uppercase"
              >
                <IconArrowLeft stroke={1.5} data-icon="inline-start" />
                Back to shop
              </Button>
            </div>
          </div>
        ) : (
          <>
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10 lg:px-10">
              <Breadcrumb className="mb-6 sm:mb-8">
                <BreadcrumbList className="text-xs tracking-wider uppercase">
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link to="/" />}>
                      Home
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link to="/shop" />}>
                      Shop
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {product.brand && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink
                          render={
                            <Link
                              to={`/shop?brand=${encodeURIComponent(product.brand)}`}
                            />
                          }
                        >
                          {product.brand}
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                    </>
                  )}
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-xs truncate normal-case">
                      {product.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
                <ProductGallery key={product.pId} product={product} />
                <ProductInfoPanel key={product.pId} product={product} />
              </div>
            </section>

            <ProductReviews key={product.pId} productId={product.pId} />

            <RelatedProducts products={related} />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetails;
