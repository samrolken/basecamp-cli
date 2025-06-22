# Migration TODO

## Tools Updated ✅
- [x] listProjects
- [x] getProject
- [x] getTodoLists
- [x] getMessages
- [x] getTodo

## Tools to Update 📝

### High Priority (Most Used)
- [ ] getComments
- [ ] getDocuments
- [ ] createTodo
- [ ] createMessage
- [ ] createComment
- [ ] createDocument

### Medium Priority
- [ ] getAllPeople
- [ ] getProjectPeople
- [ ] getTodoList (for todos in a list)
- [ ] getScheduleEntries
- [ ] getCardTableCards

### Low Priority (Less Common)
- [ ] getCampfires / getCampfireLines
- [ ] getVaults / getUploads
- [ ] getTemplates
- [ ] getRecordings
- [ ] getEvents / getLatestActivity

## Migration Pattern

1. Add `verbose` option to inputSchema:
```javascript
verbose: {
  type: 'boolean',
  description: 'Return full detailed information (default: false)',
  default: false
}
```

2. Add transform metadata:
```javascript
transform: {
  field: 'fieldName',  // e.g., 'messages', 'todos'
  type: 'typeName'     // e.g., 'messages', 'todos'
}
```

3. Update tool description to mention "Returns simplified data by default."

## Notes
- Create operations (createTodo, etc.) should also transform their response
- Consider adding response examples to tool descriptions
- Test each tool after migration