Page-number strip with prev/next arrows; collapses long ranges to first/last/neighbors + an ellipsis, for paging a table or record list.

```jsx
<Pagination page={4} totalPages={12} onChange={setPage} />
```

With an item-count range and a rows-per-page selector:

```jsx
<Pagination page={page} totalPages={totalPages} onChange={setPage}
  totalItems={totalItems} pageSize={pageSize}
  pageSizeOptions={[10, 25, 50]} onPageSizeChange={setPageSize} />
```
