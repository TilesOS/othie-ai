import type { QueryScopeCase } from "./query-scope-cases.js";

// Source judgments isolate a requirement to obtain permission from a grant
// of permission and a prohibition. No labels depend on the ShARC texts.
export const scopePermissionDocuments = [
  { name: "loan-list.md", text: "# Equipment loans\n\nYou need permission to borrow:\n\n* survey meters\n* portable monitors" },
  { name: "loan-grant.md", text: "Visitors may borrow survey meters." },
  { name: "loan-ban.md", text: "Visitors must not borrow survey meters." },
  { name: "return-list.md", text: "You need permission to return:\n- survey meters" },
  { name: "sale-list.md", text: "You need permission to sell:\n- silver frames\n- glass panels" },
  { name: "sales-heading.md", text: "# Selling glass panels\n\nYou need permission to sell:\n- copper fittings" },
  { name: "catalog.md", text: "The catalog contains the example “You need permission to borrow:”\n* survey meters" },
  { name: "other-section.md", text: "You need permission to borrow:\n- travel cases\n\n# Items for sale\n- survey meters" },
  { name: "sign-out.md", text: "You need permission to remove:\n+ red folders\n+ blue binders" },
  { name: "paper-list.md", text: "You need permission to remove:\n* archived folders" },
  { name: "entry-grant.md", text: "Members may enter the library." },
  { name: "photo-ban.md", text: "Visitors must not photograph the gallery." },
  { name: "direct.md", text: "You need permission to open the service hatch." },
  { name: "filter.md", text: "You need permission to clean:\n- intake filters" },
  { name: "pump.md", text: "You need permission to inspect:\n- water pumps" },
] as const;

export const scopePermissionCases: readonly QueryScopeCase[] = [
  { id: "need-first-item", family: "requirement", query: "Do I need permission to borrow a survey meter?", sources: ["loan-list.md"] },
  { id: "need-second-item", family: "requirement", query: "Do I need permission to borrow this portable monitor?", sources: ["loan-list.md"] },
  { id: "same-object-different-action", family: "requirement", query: "Do I need permission to return a survey meter?", sources: ["return-list.md"] },
  { id: "need-direct", family: "requirement", query: "Do I need permission to open the service hatch?", sources: ["direct.md"] },
  { id: "grant-not-requirement", family: "position", query: "Explain the permission to borrow survey meters.", sources: ["loan-grant.md"] },
  { id: "ban-not-requirement", family: "position", query: "Explain the prohibition on borrowing survey meters.", sources: ["loan-ban.md"] },
  { id: "grant-only", family: "position", query: "Do I need permission to enter the library?", sources: [] },
  { id: "ban-only", family: "position", query: "Do I need permission to photograph the gallery?", sources: [] },
  { id: "need-is-not-grant", family: "position", query: "Explain the permission to sell glass panels.", sources: [] },
  { id: "need-is-not-prohibition", family: "position", query: "Explain the prohibition on selling silver frames.", sources: [] },
  { id: "need-is-not-action-obligation", family: "position", query: "Explain the requirement to inspect water pumps.", sources: [] },
  { id: "match-list-not-heading", family: "list-scope", query: "Do I need permission to sell glass panels?", sources: ["sale-list.md"] },
  { id: "heading-with-different-list", family: "list-scope", query: "Do I need permission to sell copper fittings?", sources: ["sales-heading.md"] },
  { id: "list-ends-before-next-section", family: "list-scope", query: "Do I need permission to borrow travel cases?", sources: ["other-section.md"] },
  { id: "object-not-in-list", family: "list-scope", query: "Do I need permission to sell copper panels?", sources: [] },
  { id: "multiple-required-sources", family: "list-scope", query: "Do I need permission to remove folders?", sources: ["paper-list.md", "sign-out.md"] },
  { id: "specified-object", family: "list-scope", query: "Do I need permission to remove red folders?", sources: ["sign-out.md"] },
  { id: "cross-item-words", family: "list-scope", query: "Do I need permission to remove blue folders?", sources: [] },
  { id: "cross-source-words", family: "list-scope", query: "Do I need permission to clean water pumps?", sources: [] },
  { id: "unlisted-action", family: "list-scope", query: "Do I need permission to buy silver frames?", sources: [] },
];
