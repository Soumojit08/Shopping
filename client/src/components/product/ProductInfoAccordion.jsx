import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { parseAttributes, parseDescription } from "@/lib/format";

const ProductInfoAccordion = ({ description, attributesRaw }) => {
  const { paragraphs, bullets } = parseDescription(description);
  const attributes = parseAttributes(attributesRaw);

  return (
    <Accordion
      multiple
      defaultValue={["description", "specifications"]}
      className="mt-8"
    >
      {(paragraphs.length > 0 || bullets.length > 0) && (
        <AccordionItem value="description">
          <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
            Description
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              {paragraphs.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
              {bullets.length > 0 && (
                <ul className="list-disc space-y-1.5 pl-4">
                  {bullets.map((bullet, index) => (
                    <li key={index}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      )}

      {attributes.length > 0 && (
        <AccordionItem value="specifications">
          <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
            Specifications
          </AccordionTrigger>
          <AccordionContent>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              {attributes.map((attr) => (
                <div key={attr.label}>
                  <dt className="text-xs tracking-wider text-muted-foreground uppercase">
                    {attr.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">
                    {attr.value}
                  </dd>
                </div>
              ))}
            </dl>
          </AccordionContent>
        </AccordionItem>
      )}

      <AccordionItem value="shipping">
        <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
          Shipping & Returns
        </AccordionTrigger>
        <AccordionContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Orders dispatch within 1–2 business days. Unworn garments with
            original tags may be returned or exchanged within 30 days of
            delivery at no extra cost.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default ProductInfoAccordion;
