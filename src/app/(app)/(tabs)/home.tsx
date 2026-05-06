import { useAuth } from "@/context/auth";
import { apiJson } from "@/lib/api";
import type { Tarefa, TarefasResponse } from "@/types/api";
import { useQuery } from "@tanstack/react-query";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <View className="flex-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <Text className="text-xs uppercase tracking-wide text-slate-500">
        {label}
      </Text>
      <Text className="mt-2 text-2xl font-bold text-slate-50">{value}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["tarefas-home"],
    queryFn: async () => {
      const response = await apiJson<TarefasResponse>("/tarefas/minhas-tarefas");
      return response.tarefas;
    },
  });

  const tarefas = data ?? [];
  const hoje = startOfToday();
  const vencidas = tarefas.filter((tarefa) => new Date(tarefa.data_entrega) < hoje);
  const proxima = [...tarefas].sort(
    (a, b) =>
      new Date(a.data_entrega).getTime() - new Date(b.data_entrega).getTime()
  )[0];

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={["bottom"]}>
      <ScrollView
        className="flex-1 px-4 pt-2"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetch()}
            tintColor="#38bdf8"
          />
        }
      >
        <Text className="text-sm uppercase tracking-[2px] text-sky-400">
          Painel
        </Text>
        <Text className="mt-2 text-3xl font-bold text-slate-50">
          Ola, {user?.username || user?.email}
        </Text>
        <Text className="mt-2 text-base leading-6 text-slate-400">
          Acompanhe suas tarefas e os prazos mais proximos.
        </Text>

        <View className="mt-6 flex-row gap-3">
          <StatCard label="Total de tarefas" value={tarefas.length} />
          <StatCard label="Vencidas" value={vencidas.length} />
        </View>

        <View className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <Text className="text-sm uppercase tracking-wide text-slate-500">
            Proxima entrega
          </Text>
          {isLoading ? (
            <Text className="mt-3 text-slate-400">Carregando tarefas...</Text>
          ) : error ? (
            <Text className="mt-3 text-red-400">
              {error instanceof Error
                ? error.message
                : "Nao foi possivel carregar as tarefas."}
            </Text>
          ) : proxima ? (
            <>
              <Text className="mt-3 text-xl font-semibold text-slate-50">
                {proxima.titulo}
              </Text>
              <Text className="mt-2 text-slate-400">
                Entrega em {formatDate(proxima.data_entrega)}
              </Text>
              {proxima.descricao ? (
                <Text className="mt-3 text-sm leading-6 text-slate-300">
                  {proxima.descricao}
                </Text>
              ) : null}
            </>
          ) : (
            <Text className="mt-3 text-slate-400">
              Nenhuma tarefa cadastrada ainda.
            </Text>
          )}
        </View>

        {!isLoading && !error && tarefas.length > 0 ? (
          <View className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <Text className="text-sm uppercase tracking-wide text-slate-500">
              Entregas recentes
            </Text>
            <View className="mt-4 gap-4">
              {tarefas.slice(0, 3).map((tarefa: Tarefa) => (
                <View
                  key={tarefa.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <Text className="text-base font-semibold text-slate-100">
                    {tarefa.titulo}
                  </Text>
                  <Text className="mt-1 text-sm text-slate-400">
                    Entrega: {formatDate(tarefa.data_entrega)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
