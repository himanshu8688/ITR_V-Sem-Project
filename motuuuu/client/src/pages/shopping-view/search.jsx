import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { fetchProductDetails } from "@/store/shop/products-slice";
import {
  getSearchResults,
  resetSearchResults,
} from "@/store/shop/search-slice";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

function SearchProducts() {
  const [keyword, setKeyword] = useState("");
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();

  const { searchResults, isLoading } = useSelector((state) => state.shopSearch);
  const { productDetails } = useSelector((state) => state.shopProducts);
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { toast } = useToast();

  // 🧠 Debounced keyword search
  useEffect(() => {
    const trimmedKeyword = keyword.trim();
    if (trimmedKeyword.length > 3) {
      const delay = setTimeout(() => {
        setSearchParams(new URLSearchParams(`?keyword=${trimmedKeyword}`));
        dispatch(getSearchResults(trimmedKeyword));
      }, 500);
      return () => clearTimeout(delay);
    } else {
      setSearchParams(new URLSearchParams(`?keyword=${trimmedKeyword}`));
      dispatch(resetSearchResults());
    }
  }, [keyword, dispatch]);
   
  // 🎯 Enter key handler (trigger search instantly)
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && keyword.trim().length > 3) {
      dispatch(getSearchResults(keyword.trim()));
    }
  };

  function handleAddtoCart(getCurrentProductId, getTotalStock) {
    let getCartItems = cartItems.items || [];

    if (getCartItems.length) {
      const index = getCartItems.findIndex(
        (item) => item.productId === getCurrentProductId
      );
      if (index > -1 && getCartItems[index].quantity + 1 > getTotalStock) {
        toast({
          title: `Only ${getCartItems[index].quantity} quantity can be added`,
          variant: "destructive",
        });
        return;
      }
    }

    dispatch(
      addToCart({
        userId: user?.id,
        productId: getCurrentProductId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({ title: "Product added to cart" });
      }
    });
  }

  const handleGetProductDetails = (productId) => {
    dispatch(fetchProductDetails(productId));
  };

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  return (
    <div className="container mx-auto md:px-6 px-4 py-8">
      {/* Search bar */}
      <div className="flex justify-center mb-8">
        <div className="w-full flex items-center">
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="py-6"
            placeholder="Search Products..."
          />
        </div>
      </div>

      {/* Loader or No Result */}
      {isLoading ? (
        <h1 className="text-3xl font-bold text-center mb-10">Loading...</h1>
      ) : !searchResults.length && keyword.trim().length > 3 ? (
        <h1 className="text-5xl font-extrabold text-center">No result found!</h1>
      ) : null}

      {/* Search result cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {searchResults.map((item) => (
          <ShoppingProductTile
            key={item._id}
            handleAddtoCart={handleAddtoCart}
            product={{
              ...item,
              title: highlightKeyword(item.title, keyword),
            }}
            handleGetProductDetails={handleGetProductDetails}
          />
        ))}
      </div>

      {/* Product details modal */}
      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
}

// 🧠 Optional: Keyword highlighter for titles
function highlightKeyword(text, keyword) {
  if (!keyword || keyword.length < 3) return text;
  const regex = new RegExp(`(${keyword})`, "gi");
  return text.replace(regex, "<mark>$1</mark>");
}

export default SearchProducts;
