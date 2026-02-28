---
title: "Mermaid Diagrams: Complete Beginner's Guide (2024)"
description: "Learn how to create flowcharts, sequence diagrams, and more with Mermaid. Includes syntax examples, best practices, and export options."
date: "2024-02-28"
author: "Docmaid Team"
keywords: ["mermaid diagram", "mermaid syntax", "mermaid flowchart", "diagram as code", "mermaid js"]
image: "/blog/mermaid-diagrams-guide.png"
---

# Mermaid Diagrams: Complete Beginner's Guide (2024)

Tired of dragging boxes around in diagramming tools? **Mermaid** lets you create professional diagrams using simple text—and it's revolutionizing how developers document their work.

In this complete guide, you'll learn:
- What Mermaid is and why it matters
- How to create every type of diagram
- Syntax reference with examples
- Best practices and tips
- How to export diagrams to Google Docs

## What is Mermaid?

Mermaid is a JavaScript-based diagramming tool that renders text definitions into visual diagrams. Write this:

```
graph LR
    A[Code] --> B[Diagram]
```

Get this:

```mermaid
graph LR
    A[Code] --> B[Diagram]
```

### Why Use Mermaid?

| Traditional Tools | Mermaid |
|-------------------|---------|
| Click and drag shapes | Write text |
| Hard to version control | Git-friendly |
| Separate files | Lives in your docs |
| Manual updates | Change text, diagram updates |
| Expensive licenses | Free and open source |

**Mermaid is perfect for:**
- README files
- Technical documentation
- Architecture diagrams
- Process flows
- Database schemas

## Getting Started

### Where Can You Use Mermaid?

Mermaid is supported in:
- GitHub README files
- GitLab markdown
- Notion
- Obsidian
- VS Code (with extensions)
- Docmaid (for Google Docs export)

### Basic Syntax Structure

Every Mermaid diagram starts with a type declaration:

```
<diagram-type>
    <content>
```

For example:
```
flowchart TD
    A --> B
```

## Flowcharts

The most common diagram type. Perfect for processes and decision trees.

### Direction Options

| Code | Direction |
|------|-----------|
| `TD` or `TB` | Top to bottom |
| `BT` | Bottom to top |
| `LR` | Left to right |
| `RL` | Right to left |

### Basic Flowchart

```mermaid
flowchart TD
    A[Start] --> B[Process]
    B --> C[End]
```

```
flowchart TD
    A[Start] --> B[Process]
    B --> C[End]
```

### Node Shapes

```
[Rectangle]
(Rounded)
([Stadium])
[[Subroutine]]
[(Database)]
((Circle))
{Diamond}
{{Hexagon}}
[/Parallelogram/]
[\Trapezoid\]
```

### Decision Branches

```mermaid
flowchart TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B
```

```
flowchart TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B
```

### Subgraphs

Group related nodes:

```mermaid
flowchart TB
    subgraph Frontend
        A[React] --> B[Components]
    end
    subgraph Backend
        C[API] --> D[Database]
    end
    B --> C
```

```
flowchart TB
    subgraph Frontend
        A[React] --> B[Components]
    end
    subgraph Backend
        C[API] --> D[Database]
    end
    B --> C
```

## Sequence Diagrams

Show interactions between systems or users over time.

### Basic Sequence

```mermaid
sequenceDiagram
    User->>Server: Request
    Server->>Database: Query
    Database-->>Server: Results
    Server-->>User: Response
```

```
sequenceDiagram
    User->>Server: Request
    Server->>Database: Query
    Database-->>Server: Results
    Server-->>User: Response
```

### Arrow Types

| Arrow | Meaning |
|-------|---------|
| `->` | Solid line |
| `-->` | Dotted line |
| `->>` | Solid with arrowhead |
| `-->>` | Dotted with arrowhead |
| `-x` | Solid with X |
| `--x` | Dotted with X |

### Activation Boxes

```mermaid
sequenceDiagram
    User->>+Server: Request
    Server->>+Database: Query
    Database-->>-Server: Results
    Server-->>-User: Response
```

The `+` activates (shows processing), `-` deactivates.

### Notes and Loops

```mermaid
sequenceDiagram
    participant U as User
    participant S as Server

    Note over U,S: Authentication Flow

    U->>S: Login request

    loop Retry 3 times
        S->>S: Validate
    end

    alt Success
        S-->>U: Token
    else Failure
        S-->>U: Error
    end
```

## Entity Relationship Diagrams

Perfect for database schemas.

### Basic ERD

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    PRODUCT ||--o{ LINE_ITEM : "ordered in"
```

```
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    PRODUCT ||--o{ LINE_ITEM : "ordered in"
```

### Relationship Types

| Symbol | Meaning |
|--------|---------|
| `\|\|` | Exactly one |
| `o\|` | Zero or one |
| `}o` | Zero or more |
| `}\|` | One or more |

### With Attributes

```mermaid
erDiagram
    USER {
        int id PK
        string email
        string name
        datetime created_at
    }
    ORDER {
        int id PK
        int user_id FK
        decimal total
        string status
    }
    USER ||--o{ ORDER : places
```

## Class Diagrams

Document object-oriented designs.

```mermaid
classDiagram
    class Animal {
        +String name
        +int age
        +makeSound()
    }
    class Dog {
        +String breed
        +bark()
    }
    class Cat {
        +meow()
    }
    Animal <|-- Dog
    Animal <|-- Cat
```

```
classDiagram
    class Animal {
        +String name
        +int age
        +makeSound()
    }
    class Dog {
        +String breed
        +bark()
    }
    Animal <|-- Dog
```

### Visibility Markers

| Symbol | Meaning |
|--------|---------|
| `+` | Public |
| `-` | Private |
| `#` | Protected |
| `~` | Package |

## State Diagrams

Model system states and transitions.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review
    Review --> Draft: Changes requested
    Review --> Approved
    Approved --> Published
    Published --> [*]
```

```
stateDiagram-v2
    [*] --> Draft
    Draft --> Review
    Review --> Draft: Changes requested
    Review --> Approved
    Approved --> Published
    Published --> [*]
```

## Gantt Charts

Project timelines and schedules.

```mermaid
gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Planning
    Requirements     :a1, 2024-01-01, 7d
    Design          :a2, after a1, 5d
    section Development
    Backend         :b1, after a2, 14d
    Frontend        :b2, after a2, 14d
    section Testing
    QA              :c1, after b1, 7d
```

```
gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Planning
    Requirements     :a1, 2024-01-01, 7d
    Design          :a2, after a1, 5d
    section Development
    Backend         :b1, after a2, 14d
```

## Pie Charts

Simple data visualization.

```mermaid
pie title Traffic Sources
    "Organic" : 45
    "Direct" : 30
    "Referral" : 15
    "Social" : 10
```

```
pie title Traffic Sources
    "Organic" : 45
    "Direct" : 30
    "Referral" : 15
    "Social" : 10
```

## Git Graphs

Visualize branching strategies.

```mermaid
gitGraph
    commit
    commit
    branch feature
    checkout feature
    commit
    commit
    checkout main
    merge feature
    commit
```

## Best Practices

### 1. Keep Diagrams Simple
- Limit nodes to 10-15 per diagram
- Break complex diagrams into multiple smaller ones
- Use subgraphs to organize

### 2. Use Meaningful Labels
```
# Bad
A --> B --> C

# Good
User --> API --> Database
```

### 3. Consistent Naming
```
# Pick a style and stick to it
PascalCase: UserService, OrderController
camelCase: userService, orderController
snake_case: user_service, order_controller
```

### 4. Add Context with Notes
```
flowchart LR
    A --> B
    Note: This process runs daily
```

### 5. Use Aliases for Long Names
```
sequenceDiagram
    participant U as User
    participant AS as Authentication Service
    participant DB as PostgreSQL Database
```

## Exporting Mermaid Diagrams

### To PNG/SVG
Use the [Mermaid Live Editor](https://mermaid.live):
1. Paste your diagram code
2. Click "Download PNG" or "Download SVG"

### To Google Docs
Use [Docmaid](https://getdocmaid.com):
1. Include Mermaid blocks in your Markdown
2. Click "Export to Google Docs"
3. Diagrams render automatically as images

### To PDF
Most Markdown editors with Mermaid support can export to PDF (VS Code, Obsidian, etc.)

## Troubleshooting

### Diagram Won't Render
1. Check for syntax errors
2. Ensure proper indentation
3. Verify the diagram type is spelled correctly
4. Look for missing quotes around labels with spaces

### Text Overflow
Use shorter labels or abbreviations:
```
# Instead of:
A[This is a very long label that will overflow]

# Use:
A[Short Label]
Note: Full description here
```

### Special Characters
Escape special characters with quotes:
```
A["Label with (parentheses)"]
B["Label with [brackets]"]
```

## Quick Reference Card

```
# Flowchart
flowchart TD/LR/BT/RL
    [Rectangle] (Rounded) {Diamond} ((Circle))
    A --> B (solid arrow)
    A -.-> B (dotted arrow)
    A ==> B (thick arrow)

# Sequence
sequenceDiagram
    A->>B: Message
    A-->>B: Dotted
    Note over A,B: Note text

# ERD
erDiagram
    TABLE ||--o{ OTHER : relationship

# Class
classDiagram
    Parent <|-- Child
    class Name { +method() }

# State
stateDiagram-v2
    [*] --> State1
    State1 --> State2

# Gantt
gantt
    Task :a1, 2024-01-01, 7d
```

## Conclusion

Mermaid transforms how we create diagrams:
- **Write** diagrams as code
- **Version control** with Git
- **Update** by changing text
- **Export** anywhere you need

Start simple with flowcharts, then explore sequence diagrams and ERDs as needed.

**Ready to use Mermaid diagrams in Google Docs?**

[Try Docmaid Free →](https://getdocmaid.com)

---

*Questions? Tweet us [@getdocmaid](https://x.com/getdocmaid)*
