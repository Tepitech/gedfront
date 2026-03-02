# Categories Page Complete Redesign - TODO

## Task
Redesign http://localhost:4200/categories to display both list view AND hierarchy/tree structure

## Plan

### 1. List View Enhancement
- [x] Add hierarchy indentation to show parent-child relationships in list view
- [x] Add breadcrumb/path column showing full category path
- [x] Add visual indicators for category level (with colored dots or icons)
- [x] Improve table design with better hover effects and row actions
- [x] Add column sorting (by name, documents count, date)

### 2. Tree View Enhancement
- [x] Add connector lines between parent and child nodes
- [x] Add breadcrumb display when a category is selected
- [x] Add "Copy Path" action

### 3. Combined View Option (Hybrid)
- [x] Create a new "hybrid" view showing list with tree-like indentation

### 4. Additional Features
- [x] Add quick search/filter in list view
- [ ] Add bulk actions support
- [x] Add category path preview on hover

## Implementation Steps
1. [x] Update categories.component.ts with new template and styles
2. [x] Add new view mode options
3. [x] Add sorting functionality
4. [x] Add path/breadcrumb calculation
5. [x] Enhance visual hierarchy in list view
