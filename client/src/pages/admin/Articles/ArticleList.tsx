import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Eye,
  EyeOff,
  MoreHorizontal,
  Newspaper,
  Pencil,
  Send,
  Trash2,
} from "lucide-react";
import { Card, Chip, EmptyState } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Pagination } from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { formatDate } from "@/lib/format";
import { ARTICLE_STATUSES, type ArticleStatus } from "@shared/constants";
import type { AdminArticleSummary } from "@shared/validators/articles";
import {
  useArticles,
  useCategories,
  useDeleteArticle,
  useSetArticleStatus,
} from "./api/articles";
import { ArticleStatusBadge } from "./ArticleStatusBadge";

const ALL = "all";

interface ArticleListProps {
  search: string;
  afterBirth?: boolean;
}

export function ArticleList({ search, afterBirth }: ArticleListProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<ArticleStatus | undefined>();
  const [categoryId, setCategoryId] = useState<string>(ALL);
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<AdminArticleSummary | null>(null);
  const { data: categories } = useCategories();
  const { data, isLoading } = useArticles({
    q: search || undefined,
    status,
    categoryId: categoryId === ALL ? undefined : categoryId,
    afterBirth,
    page,
    limit: 20,
  });
  const setArticleStatus = useSetArticleStatus();
  const remove = useDeleteArticle();
  const handleApiError = useApiErrorHandler();
  const categoryOptions = categories?.filter(
    (c) => afterBirth === undefined || c.afterBirth === afterBirth
  );

  const changeStatus = async (
    article: AdminArticleSummary,
    next: ArticleStatus
  ) => {
    try {
      await setArticleStatus.mutateAsync({ id: article.id, status: next });
      toast({
        title: t(`articles.statusChanged.${next}`, { title: article.title }),
      });
    } catch (error) {
      handleApiError(error);
    }
  };

  const deleteArticle = async () => {
    if (!toDelete) return;
    try {
      await remove.mutateAsync(toDelete.id);
      toast({ title: t("articles.deleted") });
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Chip
          selected={!status}
          onClick={() => {
            setStatus(undefined);
            setPage(1);
          }}
        >
          {t("articles.allStatuses")}
        </Chip>
        {ARTICLE_STATUSES.map((value) => (
          <Chip
            key={value}
            selected={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
          >
            {t(`articles.status.${value}`)}
          </Chip>
        ))}
        <Select
          value={categoryId}
          onValueChange={(value) => {
            setCategoryId(value);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="h-[30px] w-auto min-w-[160px] rounded-pill border-none bg-white/85 px-3.5 text-sm"
            aria-label={t("articles.category")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("articles.allCategories")}</SelectItem>
            {categoryOptions?.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Card className="p-0 sm:p-0">
        {isLoading ? (
          <div className="flex flex-col gap-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : !data?.items.length ? (
          <EmptyState
            icon={Newspaper}
            title={t("articles.empty")}
            body={t("articles.emptyBody")}
          />
        ) : (
          <ul>
            {data.items.map((article, index) => (
              <li
                key={article.id}
                className={index ? "border-t border-line" : undefined}
              >
                <div className="flex items-center gap-3 px-5 py-3.5">
                  {article.imageUrl ? (
                    <img
                      src={article.imageUrl}
                      alt=""
                      className="hidden size-12 shrink-0 rounded-[12px] object-cover sm:block"
                    />
                  ) : (
                    <span className="hidden size-12 shrink-0 items-center justify-center rounded-[12px] bg-rose-50 text-faint sm:flex">
                      <Newspaper className="size-5" />
                    </span>
                  )}
                  <Link
                    to={routes.adminArticle(article.id)}
                    className="min-w-0 flex-1 group"
                  >
                    <p className="truncate font-medium group-hover:text-brand-press">
                      {article.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {[
                        article.categoryTitle,
                        article.weeks
                          ? t("articles.weekRange", {
                              from: article.weeks[0],
                              to: article.weeks[1],
                            })
                          : null,
                        t("articles.updated", {
                          date: formatDate(article.updatedAt),
                        }),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </Link>
                  <ArticleStatusBadge status={article.status} />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={t("common.actions")}
                      >
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onSelect={() =>
                          navigate(routes.adminArticle(article.id))
                        }
                      >
                        <Pencil />
                        {t("common.edit")}
                      </DropdownMenuItem>
                      {article.status !== "published" && (
                        <DropdownMenuItem
                          onSelect={() =>
                            void changeStatus(article, "published")
                          }
                        >
                          {article.status === "hidden" ? <Eye /> : <Send />}
                          {t(
                            article.status === "hidden"
                              ? "articles.show"
                              : "articles.publish"
                          )}
                        </DropdownMenuItem>
                      )}
                      {article.status === "published" && (
                        <DropdownMenuItem
                          onSelect={() => void changeStatus(article, "hidden")}
                        >
                          <EyeOff />
                          {t("articles.hide")}
                        </DropdownMenuItem>
                      )}
                      {!article.publishedAt && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            destructive
                            onSelect={() => setToDelete(article)}
                          >
                            <Trash2 />
                            {t("common.delete")}
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Pagination meta={data?.pagination} onPage={setPage} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={t("articles.deleteTitle")}
        description={t("articles.deleteBody", { title: toDelete?.title ?? "" })}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={() => void deleteArticle()}
      />
    </>
  );
}
