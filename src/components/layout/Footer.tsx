import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">VTON Studio</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Create virtual try-on experiences with AI-powered technology.
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Product</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/studio" className="text-muted-foreground hover:text-primary transition-colors">
                  Studio
                </Link>
              </li>
              <li>
                <Link href="/wardrobe" className="text-muted-foreground hover:text-primary transition-colors">
                  Wardrobe
                </Link>
              </li>
              <li>
                <Link href="/models" className="text-muted-foreground hover:text-primary transition-colors">
                  Models
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} VTON Studio. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}