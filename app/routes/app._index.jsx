import { useFetcher } from "react-router";
import { useEffect, useState } from "react";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

export async function action({ request }) {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const text = formData.get("announcement");

  /* 1️⃣ Save audit history in PostgreSQL */
  await prisma.announcementAudit.create({
    data: {
      shop: session.shop,
      text,
    },
  });

  const shopdetails = await admin.graphql(`query { shop { id } }`);
  const deat = await shopdetails.json();
  const shopid = deat.data.shop.id;

  /* 2️⃣ Sync to Shopify Metafield */
  await admin.graphql(`
    mutation {
      metafieldsSet(metafields: [{
        ownerId: "${shopid}",
        namespace: "my_app",
        key: "announcement",
        type: "single_line_text_field",
        value: "${text}"
      }]) {
        metafields {
          key
          namespace
          value
          createdAt
          updatedAt
        }
        userErrors {
          message
        }
      }
    }
  `);

  return { success: true };
}

export default function Announcement() {
  const fetcher = useFetcher();
  const [showSuccess, setShowSuccess] = useState(false);
  const [text, setText] = useState("");

  const isSubmitting = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data?.success) {
      setShowSuccess(true);
      setText("");

      const timer = setTimeout(() => setShowSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [fetcher.data]);

  return (
    <s-page heading="Announcement Banner">
      <s-layout>
        <s-layout-section>
          {showSuccess && (
            <s-banner status="success">
              Announcement has been published successfully.
            </s-banner>
          )}

          {fetcher.data?.error && (
            <s-banner status="critical">{fetcher.data.error}</s-banner>
          )}

          <s-card>
            <s-stack gap="large-100">
              <s-text type="strong">Storefront Announcement</s-text>

              <s-text tone="subdued">
                This message will appear across all storefront pages once saved.
              </s-text>

              <fetcher.Form method="post">
                <s-stack gap="small-300">
                  <s-text-field
                    label="Announcement Text"
                    name="announcement"
                    placeholder="Example: Free shipping on orders above ₹999!"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    helpText="Keep it short and clear for better visibility."
                    required
                  />

                  <s-inline-stack align="end">
                    <s-button
                      variant="primary"
                      type="submit"
                      loading={isSubmitting}
                      disabled={isSubmitting}
                    >
                      Save announcement
                    </s-button>
                  </s-inline-stack>
                </s-stack>
              </fetcher.Form>
            </s-stack>
          </s-card>
        </s-layout-section>
      </s-layout>
    </s-page>
  );
}
