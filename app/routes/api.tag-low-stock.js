import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  // Get first 50 products
  const query = `
    {
      products(first: 50) {
        edges {
          node {
            id
            title
            totalInventory
            tags
          }
        }
      }
    }
  `;

  const response = await admin.graphql(query);
  const data = await response.json();
  const products = data.data.products.edges;

  for (const { node } of products) {
    if (node.totalInventory < 5 && !node.tags.includes("LOW_STOCK")) {
      await admin.graphql(`
        mutation {
          tagsAdd(id: "${node.id}", tags: ["LOW_STOCK"]) {
            userErrors { field message }
          }
        }
      `);
    }
  }

  return new Response("✅ Tagged low-stock products!");
};
