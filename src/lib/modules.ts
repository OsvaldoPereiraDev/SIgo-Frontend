import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, LogIn, ArrowLeftRight, LogOut, Receipt, Truck,
  FileText, Wallet, ChartNoAxesCombined, FolderOpen, Images, Settings
} from "lucide-react";

export type ModuleKey =
  | "check-in" | "transferencias" | "checkout" | "despesas"
  | "fornecedores" | "faturacao" | "pagamentos" | "relatorios"
  | "documentos" | "fotografias";

export type ModuleConfig = {
  title: string;
  description: string;
  table?: string;
  icon: LucideIcon;
  columns: string[];
};

export const navigation: { label: string; href: string; icon: LucideIcon; section: string }[] = [
  { label: "Visão geral", href: "/dashboard", icon: LayoutDashboard, section: "PRINCIPAL" },
  { label: "Check-in", href: "/check-in", icon: LogIn, section: "ALOJAMENTO" },
  { label: "Transferências", href: "/transferencias", icon: ArrowLeftRight, section: "ALOJAMENTO" },
  { label: "Checkout", href: "/checkout", icon: LogOut, section: "ALOJAMENTO" },
  { label: "Despesas", href: "/despesas", icon: Receipt, section: "FINANCEIRO" },
  { label: "Fornecedores", href: "/fornecedores", icon: Truck, section: "FINANCEIRO" },
  { label: "Faturação", href: "/faturacao", icon: FileText, section: "FINANCEIRO" },
  { label: "Pagamentos", href: "/pagamentos", icon: Wallet, section: "FINANCEIRO" },
  { label: "Relatórios", href: "/relatorios", icon: ChartNoAxesCombined, section: "GESTÃO" },
  { label: "Documentos", href: "/documentos", icon: FolderOpen, section: "GESTÃO" },
  { label: "Fotografias", href: "/fotografias", icon: Images, section: "GESTÃO" },
  { label: "Configurações", href: "/configuracoes", icon: Settings, section: "SISTEMA" }
];

export const modules: Record<ModuleKey, ModuleConfig> = {
  "check-in": {
    title: "Check-in", description: "Entradas, reservas aprovadas e atribuição de cama.",
    table: "reserva", icon: LogIn, columns: ["id", "status", "data_inicio", "data_fim", "hospede_id", "cama_id"]
  },
  transferencias: {
    title: "Transferências", description: "Mudança de cama e histórico de movimentações.",
    table: "movimentacao_cama", icon: ArrowLeftRight, columns: ["realizada_em", "hospedagem_id", "cama_origem_id", "cama_destino_id", "motivo"]
  },
  checkout: {
    title: "Checkout", description: "Saídas e encerramento de hospedagens.",
    table: "hospedagem", icon: LogOut, columns: ["id", "reserva_id", "hospede_id", "checkin", "checkout", "estado"]
  },
  despesas: {
    title: "Despesas", description: "Registo, aprovação, rejeição e pagamentos de despesas.",
    table: "despesa", icon: Receipt, columns: ["descricao", "data_despesa", "valor_total", "estado_aprovacao", "estado_pagamento"]
  },
  fornecedores: {
    title: "Fornecedores", description: "Cadastro e consulta de fornecedores.",
    table: "fornecedor", icon: Truck, columns: ["nome", "nif", "pessoa_contacto", "email", "telefone", "categoria", "ativo"]
  },
  faturacao: {
    title: "Faturação", description: "Emissão e consulta de faturas.",
    table: "fatura", icon: FileText, columns: ["referencia", "data_emissao", "data_vencimento", "valor_total", "moeda", "status_fatura"]
  },
  pagamentos: {
    title: "Pagamentos", description: "Recebimentos, referências e comprovativos.",
    table: "pagamento", icon: Wallet, columns: ["fatura_id", "valor_pago", "metodo", "data_pagamento", "referencia", "comprovativo_storage_key"]
  },
  relatorios: {
    title: "Relatórios", description: "Ocupação, disponibilidade de camas e custos.",
    icon: ChartNoAxesCombined, columns: []
  },
  documentos: {
    title: "Documentos", description: "Upload, consulta, validade e download de documentos.",
    table: "documento", icon: FolderOpen, columns: ["nome_original", "categoria", "entidade_tipo", "descricao", "data_validade", "created_at"]
  },
  fotografias: {
    title: "Fotografias", description: "Galeria e associação de fotografias aos módulos.",
    table: "registo_fotografico", icon: Images, columns: ["nome_original", "entidade_tipo", "legenda", "tipo_registo", "data_captura", "created_at"]
  }
};
