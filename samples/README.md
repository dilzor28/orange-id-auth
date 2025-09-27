# Orange ID Auth Component Examples

This folder contains complete, working examples of how to integrate the Orange ID authentication component into your Angular application.

## Examples Included

### 1. Sample Sign-In Page (`sample-sign-in.component.*`)
A complete sign-in page demonstrating:
- Orange ID authentication component integration
- Event handling for authentication lifecycle
- Error handling and user feedback
- Loading states and disabled buttons
- Additional authentication methods (MetaMask)
- Responsive design

**Files:**
- `sample-sign-in.component.ts` - Component logic
- `sample-sign-in.component.html` - Template with full page layout
- `sample-sign-in.component.scss` - Custom styling

### 2. Sample Sign-Up Page (`sample-sign-up.component.*`)
A complete sign-up page demonstrating:
- Orange ID sign-up component integration
- Event handling for sign-up lifecycle
- Error handling and user feedback
- Loading states and disabled buttons
- Multiple authentication options
- Responsive design

**Files:**
- `sample-sign-up.component.ts` - Component logic
- `sample-sign-up.component.html` - Template with full page layout
- `sample-sign-up.component.scss` - Custom styling

### 3. Example Usage Component (`example-usage/`)
A comprehensive example showing different configurations:
- Basic usage
- Sign-in with event handling
- Sign-up with event handling
- Custom configuration options
- Status display and error handling

**Files:**
- `example-usage.component.ts` - Component logic
- `example-usage.component.html` - Template with all examples
- `example-usage.component.scss` - Styling for the examples

## How to Use These Examples

### 1. Copy the Components
Copy the example components to your application:

```bash
# Copy the entire examples folder
cp -r src/app/shared/components/orange-id-auth/examples/ src/app/your-module/
```

### 2. Import Required Dependencies
Make sure you have all the required Angular Material modules imported:

```typescript
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FuseAlertComponent } from '@fuse/components/alert';
```

### 3. Add Routes (Optional)
Add routes to your application to access the example pages:

```typescript
// In your app.routes.ts or module routing
{
    path: 'examples/sign-in',
    component: SampleSignInComponent
},
{
    path: 'examples/sign-up',
    component: SampleSignUpComponent
}
```

### 4. Customize for Your Application
- Update the styling to match your application's design
- Modify the authentication logic to work with your backend
- Add your own additional authentication methods
- Update the navigation links to point to your actual pages

## Key Features Demonstrated

### Event Handling
```typescript
onOrangeIdAuthStarted(): void {
    this.isConnecting = true;
    this.showAlert = false;
}

onOrangeIdAuthSuccess(): void {
    // Handle successful authentication initiation
}

onOrangeIdAuthError(error: OrangeIdAuthError): void {
    this.isConnecting = false;
    this.showErrorAlert(error.message);
}
```

### Error Handling
```typescript
private showErrorAlert(message: string): void {
    this.alert = {
        type: 'error',
        message: message,
    };
    this.showAlert = true;
}
```

### Loading States
```html
<orange-id-auth
    [disabled]="isConnecting"
    (authStarted)="onOrangeIdAuthStarted()"
    (authSuccess)="onOrangeIdAuthSuccess()"
    (authError)="onOrangeIdAuthError($event)">
</orange-id-auth>
```

### Custom Configuration
```typescript
customAuthOptions = {
    enableGoogleLogin: true,
    enableAppleLogin: true,
    enableEmailLogin: false,
    enableWalletConnect: false
};
```

## Styling Guidelines

The examples include custom SCSS that demonstrates:

1. **Component Styling**: How to style the Orange ID auth component
2. **Responsive Design**: Mobile-first approach with breakpoints
3. **Material Design**: Integration with Angular Material components
4. **Custom Themes**: Gradient backgrounds and custom colors
5. **Animations**: Smooth transitions and hover effects

### Key SCSS Features:
```scss
.mat-mdc-fab {
    transition: all 0.3s ease;
    
    &:hover:not(:disabled) {
        transform: scale(1.05);
    }
}

.fuse-alert {
    border-radius: 8px;
    
    &[type="info"] {
        background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
    }
}
```

## Integration Checklist

When integrating these examples into your application:

- [ ] Copy the component files
- [ ] Import required Angular Material modules
- [ ] Import the Orange ID auth component
- [ ] Update import paths to match your project structure
- [ ] Configure your Orange ID service settings
- [ ] Add proper error handling for your use case
- [ ] Customize styling to match your design system
- [ ] Add proper routing if needed
- [ ] Test all authentication flows
- [ ] Add proper logging and monitoring

## Troubleshooting

### Common Issues:

1. **Import Errors**: Make sure all required modules are imported
2. **Styling Issues**: Check that Angular Material themes are properly configured
3. **Service Errors**: Verify Orange ID service configuration
4. **Event Handling**: Ensure event handlers are properly bound

### Debug Tips:

1. Check browser console for errors
2. Verify component inputs and outputs
3. Test with different authentication options
4. Check network requests to Orange ID endpoints

## Support

For issues with these examples:
1. Check the main Orange ID auth component documentation
2. Verify your Angular Material setup
3. Check the Orange ID service configuration
4. Review the browser console for errors

## Version Compatibility

These examples are compatible with:
- Angular 17+
- Angular Material 17+
- TypeScript 5+
- Modern browsers (Chrome, Firefox, Safari, Edge)
