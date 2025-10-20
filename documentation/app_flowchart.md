flowchart TD
    A[Sign In Page] --> B{Auth Check}
    B -->|Authenticated| C[Dashboard]
    B -->|Not Authenticated| A
    C --> D[Wardrobe Page]
    C --> E[Models Page]
    C --> F[History Page]
    C --> G[Sign Out]
    C --> H[VTON Studio]
    H --> I[Select Model]
    I --> J[Select Garment]
    J --> K{Credits Available}
    K -->|Yes| L[Generate Try-On API Call]
    K -->|No| M[Show Insufficient Credits]
    L --> N[Call Pixelcut API]
    N --> O[Upload Result to Supabase Storage]
    O --> P[Save Generation Record]
    P --> F
    D --> Q[Upload Garment]
    Q --> R[Request Upload URL API]
    R --> S[Upload File to Storage]
    S --> D