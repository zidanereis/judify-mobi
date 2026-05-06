import { apiFetch, apiJson } from "@/lib/api";
import type { Tarefa, TarefasResponse } from "@/types/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function TarefasScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [dataEntrega, setDataEntrega] = useState("");

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["tarefas"],
    queryFn: async () => {
      const response = await apiJson<TarefasResponse>("/tarefas/minhas-tarefas");
      return [...response.tarefas].sort(
        (a, b) =>
          new Date(a.data_entrega).getTime() - new Date(b.data_entrega).getTime()
      );
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        titulo: titulo.trim(),
        descricao: descricao.trim() || null,
        data_entrega: dataEntrega.trim(),
      };
      return apiJson<Tarefa>("/tarefas", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      setIsCreateOpen(false);
      setTitulo("");
      setDescricao("");
      setDataEntrega("");
      await queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    },
    onError: (err) => {
      Alert.alert(
        "Erro ao criar tarefa",
        err instanceof Error ? err.message : "Nao foi possivel criar a tarefa."
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch(`/tarefas/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        let detail = "Nao foi possivel excluir a tarefa.";
        try {
          const body = await res.json();
          if (typeof body.detail === "string") detail = body.detail;
          else if (typeof body.message === "string") detail = body.message;
        } catch {
          /* ignore */
        }
        throw new Error(detail);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    },
    onError: (err) => {
      Alert.alert(
        "Erro ao excluir tarefa",
        err instanceof Error
          ? err.message
          : "Nao foi possivel excluir a tarefa."
      );
    },
  });

  function submitCreate() {
    if (!titulo.trim() || !dataEntrega.trim()) {
      Alert.alert("Dados obrigatorios", "Preencha titulo e data de entrega.");
      return;
    }
    createMutation.mutate();
  }

  function confirmDelete(id: string) {
    deleteMutation.mutate(id);
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={["bottom"]}>
      <View className="flex-row items-center justify-between px-4 pb-3 pt-2">
        <View>
          <Text className="text-2xl font-bold text-slate-50">Tarefas</Text>
          <Text className="mt-1 text-sm text-slate-400">
            Lista das tarefas criadas no backend.
          </Text>
        </View>
        <Pressable
          className="h-10 w-10 items-center justify-center rounded-full bg-sky-500 active:opacity-90"
          onPress={() => setIsCreateOpen(true)}
        >
          <Text className="text-2xl font-semibold text-slate-950">+</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#38bdf8" size="large" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center px-4">
          <Text className="text-center text-red-400">
            {error instanceof Error
              ? error.message
              : "Erro ao carregar tarefas."}
          </Text>
        </View>
      ) : (
        <FlatList
          className="px-4"
          data={data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              tintColor="#38bdf8"
            />
          }
          ListEmptyComponent={
            <View className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/60 p-5">
              <Text className="text-center text-slate-400">
                Nenhuma tarefa encontrada.
              </Text>
            </View>
          }
          renderItem={({ item }: { item: Tarefa }) => (
            <View className="mb-3 rounded-3xl border border-slate-800 bg-slate-900/90 p-4">
              <Pressable onPress={() => router.push(`/tarefa/${item.id}`)}>
                <View className="flex-row items-start justify-between gap-4">
                  <Text className="flex-1 text-base font-semibold text-slate-50">
                    {item.titulo}
                  </Text>
                  <Text className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-300">
                    {formatDate(item.data_entrega)}
                  </Text>
                </View>
                <Text className="mt-3 text-sm leading-6 text-slate-400">
                  {item.descricao?.trim() || "Sem descricao informada."}
                </Text>
              </Pressable>
              <Pressable
                className="mt-4 self-end rounded-lg border border-red-500/40 px-3 py-2 active:opacity-80"
                onPress={() => confirmDelete(item.id)}
                disabled={deleteMutation.isPending}
              >
                <Text className="text-sm font-medium text-red-400">Excluir</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <Modal
        visible={isCreateOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsCreateOpen(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="rounded-t-3xl bg-slate-950 p-5">
            <Text className="text-xl font-bold text-slate-50">Nova tarefa</Text>
            <Text className="mt-1 text-sm text-slate-400">
              Informe titulo e data de entrega (YYYY-MM-DD).
            </Text>

            <TextInput
              className="mt-4 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100"
              placeholder="Titulo"
              placeholderTextColor="#64748b"
              value={titulo}
              onChangeText={setTitulo}
            />
            <TextInput
              className="mt-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100"
              placeholder="Descricao (opcional)"
              placeholderTextColor="#64748b"
              value={descricao}
              onChangeText={setDescricao}
              multiline
            />
            <TextInput
              className="mt-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100"
              placeholder="2026-04-29"
              placeholderTextColor="#64748b"
              value={dataEntrega}
              onChangeText={setDataEntrega}
              autoCapitalize="none"
            />

            <View className="mt-5 flex-row justify-end gap-3">
              <Pressable
                className="rounded-xl border border-slate-700 px-4 py-3"
                onPress={() => setIsCreateOpen(false)}
                disabled={createMutation.isPending}
              >
                <Text className="font-medium text-slate-300">Cancelar</Text>
              </Pressable>
              <Pressable
                className="rounded-xl bg-sky-500 px-4 py-3 active:opacity-90"
                onPress={submitCreate}
                disabled={createMutation.isPending}
              >
                <Text className="font-semibold text-slate-950">
                  {createMutation.isPending ? "Salvando..." : "Salvar"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
