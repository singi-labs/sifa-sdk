---
'@singi-labs/sifa-sdk': patch
---

View types for media on project and talk records (singi-labs/sifa-workspace#832, getProfileView 0.15.19): `MediaImageView`, `MediaVideoView`, `MediaDocumentView` and the `MediaView` union with `isMediaImageView` / `isMediaVideoView` / `isMediaDocumentView` and `featuredMediaImageView`. `ProfileProject` and `ProjectView` gain `media` and `links` (as `InvolvementLinkView`); `ProfilePresentation`, `ProfilePresentationDelivery`, `PresentationView` and `PresentationDeliveryView` gain `media`. JSON-LD: project, talk and delivery media become `schema:associatedMedia` nodes (ImageObject, VideoObject, DigitalDocument); an uploaded recording or slide deck fills `recordedIn` / `workFeatured` when no link does, and the featured media image stands in for a missing cover image.
