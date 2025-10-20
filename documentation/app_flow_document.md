# App Flow Document

## Onboarding and Sign-In/Sign-Up
When a new user first arrives at the application, they land on a simple welcome page that briefly introduces the Virtual Try-On Studio. From this page, the user can choose to sign up or sign in using the buttons prominently displayed. If they are brand new, they click the sign-up button and are taken to a form where they enter their email address and a password. After filling in these fields and submitting the form, the application calls Supabase Auth to create the account. Supabase then sends a confirmation email with a verification link. Once the user clicks that link, they return to the app and are automatically signed in.

Alternatively, the user may opt to sign up or sign in using a social provider if social logins (such as Google or GitHub) have been enabled. In that case, clicking the social login button opens a secure popup or redirect managed by Supabase Auth. Upon successful authentication, the user is returned to the app and granted a session.

If the user already has an account, they click the sign-in link to view a form that asks for their email and password. Submitting this form triggers Supabase Auth to verify the credentials. On success, the application stores the session and redirects them to the main dashboard. A link labeled “Forgot password?” sits below the sign-in fields. Clicking that link takes the user to a password recovery page where they enter their email. Supabase then sends a password reset email. The user follows the link in that email to a secure reset form, enters a new password, and is redirected back to the sign-in page.

At any time after signing in, the user can sign out using a link in the header or sidebar. Clicking it calls Supabase’s sign-out method, clears the local session, and brings the user back to the welcome page.

## Main Dashboard or Home Page
Once authenticated, the user lands on the Virtual Try-On Studio dashboard. The layout features a persistent sidebar on the left with navigation links labeled Studio, Wardrobe, Models, History, and Settings. A header at the top displays the application logo on the left and the user’s avatar with a sign-out option on the right.

The main content area initially shows the Studio view. Here, the user sees two panels: on the left, a gallery of uploaded models and available garments; on the right, a preview canvas. Above the canvas is a button labeled "Generate Try-On" and a progress indicator that appears during processing. At the bottom of the page, an inline help message guides the user on how to upload new items.

Clicking any link in the sidebar smoothly transitions the user to that section. The sidebar remains in view so the user can navigate to other parts of the app without losing context.

## Detailed Feature Flows and Page Transitions
### Virtual Try-On Studio Flow
In the Studio section, users choose a model image and a garment image. Selecting an item highlights it. When both selections are made, the user clicks the "Generate Try-On" button. This triggers a TanStack Query mutation that calls the `/api/generate-try-on` route. That API route authenticates the session with Supabase, fetches the selected image URLs from storage, calls the Pixelcut API to perform the try-on, then uploads the resulting image to Supabase Storage and records the generation in the database. While this happens, the UI shows a spinner and disables the button. When the API returns success, the spinner hides, the canvas updates with the new image, and a toast notification appears confirming the result.

### Wardrobe Management Flow
When the user navigates to Wardrobe, they see a grid of their uploaded garment images. A prominently placed upload area invites them to drag and drop or click to select files. Upon file selection, the app requests a signed upload URL from the `/api/upload-url` endpoint. That endpoint signs a URL for Supabase Storage, which the client then uses to upload the file directly. After a successful upload, the client notifies the server to record the new garment entry in the database. TanStack Query invalidates the wardrobe query to refresh the image grid.

### Models Management Flow
The Models page follows the same pattern as Wardrobe. The user clicks to upload or drag a model photo, the app requests a signed URL, uploads the file to storage, and then records the new model entry. The page refreshes to show the new model thumbnail.

### History Viewing Flow
In the History section, the user sees a chronological grid of all past try-on images they have generated. Each image card shows the date, the model name, and the garment name. Clicking on a history card opens a modal with a larger view and options to download or delete that record. Deletion calls an API route that removes the storage object and database record, then refreshes the grid.

## Settings and Account Management
The Settings page allows the user to update their profile and preferences. They can change their display name, upload a new avatar, or update their email. Each change uses a React Hook Form with Zod validation. Submitting the form calls Supabase Auth methods or updates the user’s profile record in the database via a protected API route. Below the profile section, notification preferences let the user toggle email alerts for successful generations or errors.

If the application supports subscription or credits, a dedicated billing tab appears in Settings. There, the user can view their current credit balance, purchase additional credits via an integrated payment form, and review past transactions. Completing a purchase refreshes the credit balance in real time.

After saving any settings, the user sees a confirmation message. A link at the top of the Settings content lets them return to the Studio view with one click.

## Error States and Alternate Paths
When users enter invalid data in sign-up or sign-in forms, the form fields highlight in red and inline messages explain the issue. If the password recovery email fails to send, the user sees a clear error message and can retry. During file uploads, network failures trigger a retry button next to the failed file and a notification explaining the connection issue.

If the Pixelcut API is unreachable or returns an error during generation, the `/api/generate-try-on` route responds with an error code. The front end catches this in the mutation’s `onError` callback and displays a toast saying the service is temporarily unavailable. The user can then try again later. If the user has insufficient credits, the API returns an authorization error and the UI shows a prompt to purchase more credits.

Should the user’s session expire while they are active in the app, any API call returns an unauthorized error. The global error handler intercepts this, clears the local session, and redirects the user to the sign-in page with a message saying their session has expired.

## Conclusion and Overall App Journey
From the moment a new user lands on the welcome page, they are guided through creating or signing into their account. After authentication, they arrive at a clean dashboard where they can upload photos of garments and models in their respective sections. In the Studio, they select a model and a garment, generate a try-on image, and view results in real time. Their past results accumulate in the History page for review or download. Settings let them manage their profile, preferences, and any credits or subscriptions. Throughout the journey, clear messaging and error handling keep the user informed. The smooth navigation and consistent layout ensure that every action, from signing up to generating images, fits together in a cohesive and intuitive flow.