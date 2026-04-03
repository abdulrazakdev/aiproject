import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartCourse = {
  id: string;
  title: string;
  slug: string;
  thumbnail: string | null;
  price: number;
  discountPrice: number | null;
  instructor: {
    name: string | null;
  };
};

type CartState = {
  items: CartCourse[];
  addItem: (course: CartCourse) => void;
  removeItem: (courseId: string) => void;
  clearCart: () => void;
  totalPrice: () => number;
  isInCart: (courseId: string) => boolean;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (course) => {
        const exists = get().items.some((item) => item.id === course.id);
        if (exists) return;
        set((state) => ({ items: [...state.items, course] }));
      },

      removeItem: (courseId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== courseId),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      totalPrice: () => {
        return get().items.reduce((total, item) => {
          return total + (item.discountPrice ?? item.price);
        }, 0);
      },

      isInCart: (courseId) => {
        return get().items.some((item) => item.id === courseId);
      },
    }),
    {
      name: "lms-cart",
    }
  )
);
