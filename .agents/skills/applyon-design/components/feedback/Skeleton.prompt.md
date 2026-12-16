Shimmering placeholders shown while content loads. `SkeletonCard` mimics one `Card`-shaped block; `SkeletonTable` mimics `DataTable` rows/columns — swap in for the real component until data arrives.

```jsx
{loading ? <SkeletonTable rows={5} columns={4} /> : <DataTable columns={columns} rows={rows} />}
```
