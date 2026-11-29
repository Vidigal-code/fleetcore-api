'use client';

import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';

import { useBrandsQuery } from '@/entities/brand/api/brand-api';
import type { Brand } from '@/entities/brand/model/types';
import { useModelsQuery } from '@/entities/model/api/model-api';
import type { Model } from '@/entities/model/model/types';
import {
  useCreateVehicleMutation,
  useDeleteVehicleMutation,
  useUpdateVehicleMutation,
  useVehiclesQuery,
} from '@/entities/vehicle/api/vehicle-api';
import type { Vehicle, VehicleFilters } from '@/entities/vehicle/model/types';
import type { VehicleFormValues } from '@/features/vehicles/manage/model/vehicle-schema';
import { FLEET_LIST_PAGE_SIZE } from '@/shared/config/pagination';
import { extractErrorMessage } from '@/shared/api/http-error';

const DEFAULT_LIMIT = FLEET_LIST_PAGE_SIZE;

const initialFilters: VehicleFilters = {
  page: 1,
  limit: DEFAULT_LIMIT,
};

interface VehicleWorkbenchFeedback {
  error: string | null;
  success: string | null;
}

interface VehicleCollection {
  items: Vehicle[];
  total: number;
  page: number;
  limit: number;
}

export interface VehicleWorkbenchState {
  filters: VehicleFilters;
  editingVehicle: Vehicle | null;
  brands: Brand[];
  models: Model[];
  collection: VehicleCollection;
  isLoading: boolean;
  isSubmitting: boolean;
  feedback: VehicleWorkbenchFeedback;
  loadError: string | null;
}

export interface VehicleWorkbenchActions {
  setEditingVehicle: (vehicle: Vehicle | null) => void;
  createVehicle: (payload: VehicleFormValues) => Promise<boolean>;
  updateVehicle: (payload: VehicleFormValues) => Promise<boolean>;
  deleteVehicle: (vehicleId: string) => Promise<void>;
  applyFilters: (patch: VehicleFilters) => void;
  changePage: (page: number) => void;
  resetFeedback: () => void;
  retryQueries: () => void;
}

export const useVehicleWorkbench = (): [VehicleWorkbenchState, VehicleWorkbenchActions] => {
  const [filters, setFilters] = useState<VehicleFilters>(initialFilters);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [feedback, setFeedback] = useState<VehicleWorkbenchFeedback>({ error: null, success: null });

  const vehiclesQuery = useVehiclesQuery(filters);
  const brandsQuery = useBrandsQuery();
  const modelsQuery = useModelsQuery();

  const createVehicleMutation = useCreateVehicleMutation();
  const updateVehicleMutation = useUpdateVehicleMutation();
  const deleteVehicleMutation = useDeleteVehicleMutation();

  useEffect(() => {
    startTransition(() => {
      setFeedback({ error: null, success: null });
    });
  }, [editingVehicle?.id]);

  const brands = brandsQuery.data ?? [];
  const models = modelsQuery.data ?? [];
  const queryError = vehiclesQuery.error ?? brandsQuery.error ?? modelsQuery.error;

  const collection: VehicleCollection = useMemo(
    () => ({
      items: vehiclesQuery.data?.items ?? [],
      total: vehiclesQuery.data?.total ?? 0,
      page: vehiclesQuery.data?.page ?? filters.page ?? 1,
      limit: vehiclesQuery.data?.limit ?? filters.limit ?? DEFAULT_LIMIT,
    }),
    [vehiclesQuery.data, filters.page, filters.limit],
  );

  useEffect(() => {
    if (!vehiclesQuery.data || vehiclesQuery.isPlaceholderData) return;
    const { total, limit } = vehiclesQuery.data;
    const lastPage = Math.max(1, Math.ceil(total / limit));
    if ((filters.page ?? 1) > lastPage) {
      startTransition(() => setFilters((previous) => ({ ...previous, page: lastPage })));
    }
  }, [vehiclesQuery.data, vehiclesQuery.isPlaceholderData, filters.page]);

  const isLoading = vehiclesQuery.isLoading || vehiclesQuery.isFetching;
  const isSubmitting =
    createVehicleMutation.isPending ||
    updateVehicleMutation.isPending ||
    deleteVehicleMutation.isPending;

  const createVehicle = useCallback(
    async (payload: VehicleFormValues) => {
      try {
        setFeedback({ error: null, success: null });
        await createVehicleMutation.mutateAsync(payload);
        setFeedback({ error: null, success: 'Veículo registrado com sucesso.' });
        setFilters((prev) => ({ ...prev, page: 1 }));
        return true;
      } catch (error) {
        setFeedback({ error: extractErrorMessage(error), success: null });
        return false;
      }
    },
    [createVehicleMutation],
  );

  const updateVehicle = useCallback(
    async (payload: VehicleFormValues) => {
      if (!editingVehicle) return false;
      try {
        setFeedback({ error: null, success: null });
        await updateVehicleMutation.mutateAsync({ id: editingVehicle.id, input: payload });
        setFeedback({ error: null, success: 'Veículo atualizado com sucesso.' });
        setEditingVehicle(null);
        return true;
      } catch (error) {
        setFeedback({ error: extractErrorMessage(error), success: null });
        return false;
      }
    },
    [editingVehicle, updateVehicleMutation],
  );

  const deleteVehicle = useCallback(
    async (vehicleId: string) => {
      try {
        setFeedback({ error: null, success: null });
        await deleteVehicleMutation.mutateAsync(vehicleId);
        setFeedback({ error: null, success: 'Veículo removido com sucesso.' });
        if (editingVehicle?.id === vehicleId) {
          setEditingVehicle(null);
        }
      } catch (error) {
        setFeedback({ error: extractErrorMessage(error), success: null });
      }
    },
    [deleteVehicleMutation, editingVehicle],
  );

  const applyFilters = useCallback((patch: VehicleFilters) => {
    setFilters((prev) => ({
      ...prev,
      licensePlate: patch.licensePlate,
      brandId: patch.brandId,
      modelId: patch.modelId,
      page: patch.page ?? 1,
      limit: patch.limit ?? prev.limit ?? DEFAULT_LIMIT,
    }));
  }, []);

  const changePage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const resetFeedback = useCallback(() => {
    setFeedback({ error: null, success: null });
  }, []);

  return [
    {
      filters,
      editingVehicle,
      brands,
      models,
      collection,
      isLoading,
      isSubmitting,
      feedback,
      loadError: queryError ? extractErrorMessage(queryError) : null,
    },
    {
      setEditingVehicle,
      createVehicle,
      updateVehicle,
      deleteVehicle,
      applyFilters,
      changePage,
      resetFeedback,
      retryQueries: () => {
        void vehiclesQuery.refetch();
        void brandsQuery.refetch();
        void modelsQuery.refetch();
      },
    },
  ];
};
