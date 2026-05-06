import { apiJson } from "@/lib/api";
import type { TarefaResponse } from "@/types/api";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";

function formatDate(date: string) {
  return new Date(date).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="mb-3 border-b border-slate-800 pb-3">
      <Text className="text-xs uppercase text-slate-500">{label}</Text>
      <Text className="mt-1 text-base text-slate-100">{value}</Text>
    </View>
  );
}

export default function TarefaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["tarefa", id],
    queryFn: async () => {
      const response = await apiJson<TarefaResponse>(`/tarefas/${id}`);
      return response.tarefa;
    },
    enabled: !!id,
  });

  const err = error as Error;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: data?.titulo ?? "Detalhe da tarefa",
          headerStyle: { backgroundColor: "#21348d" },
          headerTintColor: "#0c5cac",
          headerShadowVisible: false,
        }}
      />
      <ScrollView className="flex-1 bg-slate-950 px-4 py-4">
        {isLoading ? (
          <View className="mt-8 items-center">
            <ActivityIndicator color="#6e38f8" />
          </View>
        ) : error ? (
          <Text className="text-red-400">{err.message}</Text>
        ) : data ? (
          <View className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <Text className="mb-4 text-xl font-bold text-slate-50">
              {data.titulo}
            </Text>
            <Text className="mb-6 text-base leading-6 text-slate-300">
              {data.descricao?.trim() || "Sem descricao informada."}
            </Text>
            <Row label="Entrega" value={formatDate(data.data_entrega)} />
            {data.created_at ? (
              <Row label="Criada em" value={formatDate(data.created_at)} />
            ) : null}
            {data.updated_at ? (
              <Row label="Atualizada em" value={formatDate(data.updated_at)} />
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </>
  );
}
