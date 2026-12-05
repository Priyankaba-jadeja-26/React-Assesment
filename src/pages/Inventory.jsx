import { useEffect, useMemo, useState } from "react";
import { mockProducts, mockTransactions } from "../data/mockData";
import "./Inventory.css";
import PermissionGuard from "../components/PermissionGuard";

const PRODUCT_KEY = "mockProducts";
const TRANSACTION_KEY = "mockTransactions";

export default function Inventory() {
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem(PRODUCT_KEY);
      return saved ? JSON.parse(saved) : mockProducts;
    } catch {
      return mockProducts;
    }
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "Electronics",
    price: "",
    quantity: "",
  });

  useEffect(() => {
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
  }, [products]);

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  const getStockStatus = (quantity) => {
    if (quantity === 0) return "Out of Stock";
    if (quantity <= 10) return "Low Stock";
    return "In Stock";
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.id.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesStock =
        stockFilter === "All" ||
        getStockStatus(product.quantity) === stockFilter;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, category, stockFilter]);

  const addProduct = (event) => {
    event.preventDefault();

    const price = Number(newProduct.price);
    const quantity = Number(newProduct.quantity);

    if (
      !newProduct.name.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      return;
    }

    const productId = `P${Date.now()}`;
    const transactionId = `TXN-${productId}`;

    const product = {
      id: productId,
      name: newProduct.name.trim(),
      category: newProduct.category,
      price,
      quantity,
    };

    // Read the latest shared transactions before updating them.
    let transactions;

    try {
      const savedTransactions = localStorage.getItem(TRANSACTION_KEY);
      transactions = savedTransactions
        ? JSON.parse(savedTransactions)
        : mockTransactions;

      if (!Array.isArray(transactions)) {
        throw new Error("Invalid transaction data");
      }
    } catch {
      alert("Unable to read Accounting data. Please try again.");
      return;
    }

    // Save product and corresponding purchase expense.
    const expense = {
      id: transactionId,
      description: `Inventory purchase - ${product.name}`,
      category: "Inventory",
      type: "Expense",
      amount: price * quantity,
      date: new Date().toISOString().slice(0, 10),
      status: "Completed",
      organizationId: "org1",
      sourceProductId: productId,
    };

    try {
      localStorage.setItem(
        TRANSACTION_KEY,
        JSON.stringify([...transactions, expense]),
      );

      setProducts((current) => [product, ...current]);

      setNewProduct({
        name: "",
        category: "Electronics",
        price: "",
        quantity: "",
      });

      setShowForm(false);
    } catch {
      alert("Unable to save the product or expense. Please try again.");
    }
  };

  const inStock = products.filter((p) => p.quantity > 10).length;
  const lowStock = products.filter(
    (p) => p.quantity > 0 && p.quantity <= 10,
  ).length;
  const outOfStock = products.filter((p) => p.quantity === 0).length;

  return (
    <section className="inventory-page">
      <div className="inventory-heading">
        <div>
          <h1>Inventory</h1>
          <p>Manage products, categories, and stock levels.</p>
        </div>

        <PermissionGuard permission="inventory.create">
          <button
            className="add-product-btn"
            onClick={() => setShowForm(true)}
          >
            + Add Product
          </button>
        </PermissionGuard>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat">
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>
        <div className="inventory-stat">
          <span>In Stock</span>
          <strong>{inStock}</strong>
        </div>
        <div className="inventory-stat">
          <span>Low Stock</span>
          <strong>{lowStock}</strong>
        </div>
        <div className="inventory-stat">
          <span>Out of Stock</span>
          <strong>{outOfStock}</strong>
        </div>
      </div>

      <div className="inventory-panel">
        <div className="inventory-toolbar">
          <input
            type="search"
            placeholder="Search product name or ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
          >
            {["All", "In Stock", "Low Stock", "Out of Stock"].map(
              (item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Stock Status" : item}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product</th>
                <th>Category</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Stock Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const status = getStockStatus(product.quantity);

                return (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td className="product-name">{product.name}</td>
                    <td>{product.category}</td>
                    <td>₹{product.price.toLocaleString("en-IN")}</td>
                    <td>{product.quantity}</td>
                    <td>
                      <span
                        className={`stock-badge ${status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    No products found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="inventory-modal-backdrop">
          <form className="inventory-form" onSubmit={addProduct}>
            <h2>Add Product</h2>

            <label>
              Product Name
              <input
                required
                maxLength={100}
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
                placeholder="Enter product name"
              />
            </label>

            <label>
              Category
              <select
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    category: e.target.value,
                  })
                }
              >
                {["Electronics", "Office Supplies", "Furniture", "Other"].map(
                  (item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ),
                )}
              </select>
            </label>

            <label>
              Unit Price (₹)
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={newProduct.price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, price: e.target.value })
                }
                placeholder="Enter price"
              />
            </label>

            <label>
              Quantity
              <input
                required
                type="number"
                min="0"
                step="1"
                value={newProduct.quantity}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, quantity: e.target.value })
                }
                placeholder="Enter quantity"
              />
            </label>

            <div className="inventory-form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="add-product-btn">
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}