"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CheckoutInput } from "../types/checkout";
import { checkoutRepository } from "../api";
import { cartQueryKey } from "../../cart/hooks/use-cart";
import {
  orderQueryKey,
  ordersRootKey,
} from "../../orders/hooks/use-orders";

export function useFreight(addressId: string | null) {
  return useQuery({
    queryKey: ["freight", addressId],
    queryFn: () => checkoutRepository.getFreight(addressId!),
    enabled: !!addressId,
    retry: false,
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CheckoutInput) => checkoutRepository.checkout(input),
    onSuccess: (sale) => {
      // A página de acompanhamento abre sem loading e o badge do carrinho zera.
      queryClient.setQueryData(orderQueryKey(sale.saleId), sale);
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
      void queryClient.invalidateQueries({ queryKey: ordersRootKey });
    },
  });
}
